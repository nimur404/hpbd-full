UPDATE "paid_service_profiles" AS profile
SET "services" = ARRAY(
    SELECT COALESCE(category."id"::text, service.value)
    FROM unnest(profile."services") WITH ORDINALITY AS service(value, ordinal)
    LEFT JOIN LATERAL (
        SELECT candidate."id", candidate."slug", candidate."name"
        FROM "service_categories" AS candidate
        WHERE candidate."id"::text = service.value
           OR candidate."slug" = service.value
           OR lower(candidate."name") = lower(service.value)
        ORDER BY CASE
            WHEN candidate."id"::text = service.value THEN 0
            WHEN candidate."slug" = service.value THEN 1
            ELSE 2
        END
        LIMIT 1
    ) AS category ON true
    ORDER BY service.ordinal
)
WHERE cardinality(profile."services") > 0;
