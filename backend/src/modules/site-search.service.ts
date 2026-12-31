import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';

type SearchItem = { type: 'paid-service' | 'volunteer' | 'organization' | 'station'; id: string; name: string; description: string; location: string; categories: { id: string; name: string }[]; href: string; score: number };

const normalize = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

@Injectable()
export class SiteSearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(rawQuery: string) {
    const query = normalize(rawQuery);
    const bloodGroup = rawQuery.match(/(?:^|\W)(AB|A|B|O)[+-](?=$|\W)/i)?.[0].trim().toUpperCase();
    const terms = [...new Set(query.split(/\s+/).filter(Boolean))].slice(0, 8);
    if (!terms.length) return { query: rawQuery.trim(), total: 0, results: [] };
    const textConditions = (fields: string[]) => fields.flatMap((field) => [
      { [field]: { contains: rawQuery.trim(), mode: 'insensitive' as const } },
      ...terms.map((term) => ({ [field]: { contains: term, mode: 'insensitive' as const } })),
    ]);
    const categories = await this.prisma.serviceCategory.findMany({
      where: { isActive: true, OR: [...textConditions(['name', 'slug'])] },
      select: { id: true, name: true, slug: true }, take: 30,
    });
    const categoryAliases = [...new Set(categories.flatMap((category) => [category.id, category.slug, category.name]))];
    const categorySearch = categoryAliases.length ? [{ services: { hasSome: categoryAliases } }] : [];
    const skillSearch = categoryAliases.length ? [{ skills: { hasSome: categoryAliases } }] : [];
    const [paidProfiles, volunteerProfiles, organizationProfiles, stations] = await Promise.all([
      this.prisma.paidServiceProfile.findMany({
        where: { OR: [...textConditions(['description', 'location']), ...(bloodGroup ? [{ bloodGroups: { has: bloodGroup } }] : []), ...categorySearch, { user: { is: { OR: textConditions(['name']) } } }] },
        include: { user: { select: { id: true, name: true } } }, orderBy: { updatedAt: 'desc' }, take: 100,
      }),
      this.prisma.volunteerProfile.findMany({
        where: { OR: [...textConditions(['bio', 'location']), ...(bloodGroup ? [{ bloodGroups: { has: bloodGroup } }] : []), ...skillSearch, { user: { is: { OR: textConditions(['name']) } } }] },
        include: { user: { select: { id: true, name: true } } }, orderBy: [{ isAvailable: 'desc' }, { updatedAt: 'desc' }], take: 100,
      }),
      this.prisma.organizationProfile.findMany({
        where: { OR: [...textConditions(['name', 'type', 'location', 'description']), ...(bloodGroup ? [{ bloodGroups: { has: bloodGroup } }] : []), ...(terms.length || categoryAliases.length ? [{ services: { hasSome: [...new Set([...terms, ...categoryAliases])] } }] : [])] },
        include: { user: { select: { id: true, name: true } } }, orderBy: { updatedAt: 'desc' }, take: 100,
      }),
      this.prisma.serviceStation.findMany({
        where: { isActive: true, OR: [...textConditions(['name', 'phone', 'alternatePhone', 'division', 'district', 'upazila']), { category: { is: { OR: [...textConditions(['name'])] } } }] },
        include: { category: { select: { id: true, name: true } } }, orderBy: { name: 'asc' }, take: 100,
      }),
    ]);

    const categoryByAlias = new Map(categories.flatMap((category) => [[category.id, category], [category.slug, category], [category.name.toLowerCase(), category]]));
    const findCategories = (values: string[]) => [...new Map(values.map((value) => {
      const category = categoryByAlias.get(value) ?? categoryByAlias.get(value.toLowerCase());
      return category ? [category.id, { id: category.id, name: category.name }] : ['', null];
    }).filter((entry): entry is [string, { id: string; name: string }] => Boolean(entry[1])))].map(([, category]) => category);
    const score = (fields: string[], values: string[]) => {
      const normalizedFields = fields.map(normalize);
      let value = normalizedFields.includes(query) ? 120 : normalizedFields.some((field) => field.startsWith(query)) ? 90 : normalizedFields.some((field) => field.includes(query)) ? 65 : 0;
      for (const term of terms) if (normalizedFields.some((field) => field.split(' ').includes(term))) value += 12;
      if (values.length) value += Math.min(findCategories(values).length * 30, 60);
      return value;
    };

    const results: SearchItem[] = [
      ...paidProfiles.map((profile) => {
        const matchedCategories = findCategories(profile.services);
        return { type: 'paid-service' as const, id: profile.userId, name: profile.user.name, description: profile.description, location: profile.location, categories: matchedCategories, href: matchedCategories[0] ? `/help/${matchedCategories[0].id}` : '/help', score: score([profile.user.name, profile.location, profile.description, ...matchedCategories.map((item) => item.name), ...profile.bloodGroups], profile.services) };
      }),
      ...volunteerProfiles.map((profile) => {
        const matchedCategories = findCategories(profile.skills);
        return { type: 'volunteer' as const, id: profile.userId, name: profile.user.name, description: profile.bio, location: profile.location, categories: matchedCategories, href: matchedCategories[0] ? `/help/${matchedCategories[0].id}` : '/volunteers', score: score([profile.user.name, profile.location, profile.bio, ...matchedCategories.map((item) => item.name), ...profile.bloodGroups], profile.skills) };
      }),
      ...organizationProfiles.map((profile) => ({ type: 'organization' as const, id: profile.id, name: profile.name, description: profile.description, location: profile.location, categories: [], href: `/organizations/${profile.id}`, score: score([profile.name, profile.type, profile.location, profile.description, ...profile.services, ...profile.bloodGroups], profile.services) })),
      ...stations.map((station) => ({ type: 'station' as const, id: station.id, name: station.name, description: `${station.category.name} contact information`, location: [station.upazila, station.district, station.division].join(', '), categories: [{ id: station.category.id, name: station.category.name }], href: `/help/${station.category.id}`, score: score([station.name, station.phone, station.alternatePhone ?? '', station.division, station.district, station.upazila, station.category.name], []) })),
    ].filter((item) => item.score > 0).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

    return { query: rawQuery.trim(), total: results.length, results: results.slice(0, 18) };
  }
}
