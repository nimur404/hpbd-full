UPDATE "volunteer_profiles" AS profile
SET "skills" = ARRAY(
    SELECT COALESCE(category."id"::text, service.value)
    FROM unnest(profile."skills") WITH ORDINALITY AS service(value, ordinal)
    LEFT JOIN LATERAL (
        SELECT candidate."id", candidate."slug", candidate."name"
        FROM "service_categories" AS candidate
        WHERE candidate."id"::text = service.value
           OR candidate."slug" = service.value
           OR lower(candidate."name") = lower(service.value)
           OR (lower(service.value) IN ('medical', 'first-aid') AND candidate."slug" = 'doctors-&-clinics')
           OR (lower(service.value) = 'blood' AND candidate."slug" = 'blood-banks-&-blood-donors')
           OR (lower(service.value) = 'transport' AND candidate."slug" = 'emergency-transport')
        ORDER BY CASE
            WHEN candidate."id"::text = service.value THEN 0
            WHEN candidate."slug" = service.value THEN 1
            WHEN lower(candidate."name") = lower(service.value) THEN 2
            ELSE 3
        END
        LIMIT 1
    ) AS category ON true
    ORDER BY service.ordinal
)
WHERE cardinality(profile."skills") > 0;
