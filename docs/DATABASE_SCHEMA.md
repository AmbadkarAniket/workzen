# Database schema

| Collection purpose | Main fields and indexes |
| --- | --- |
| Users | Unique normalized email, password hash and embedded profile. |
| Sessions | Owner, unique refresh-token digest and expiration with a TTL index. |
| Jobs | Unique provider/board and source ID pair, title, company, location, source URL and label, plain-text description and truncation flag, optional employment label, supplied expiry date, source availability status and last status-check time. `closedAt` records confirmed closure or withdrawal from a complete employer-board snapshot. A newer `lastSeenAt` makes it searchable again unless expired or source status is unknown. |
| Source syncs | Shared public source state, unique source key, lease ID/expiry, next allowed refresh, last success, outcome and count. Workers own this collection. Only safe status fields are returned to signed-in clients. There is no user ID because these records describe shared public feeds. |
| Applications | Owner, job reference, status and notes. One record per user and job. |
| Resumes | Owner, display name and byte count. A private filesystem file is keyed by the generated record ID. |
| Agent tasks | Owner, type, input, status, results, attempt count and lease. An optional unique schedule key deduplicates scheduled work. |
| Notifications | Owner, job reference, message and read state. One notification per owner and job. |
| Usage records | One counter per owner and UTC day, with a TTL index for expired counters. |

Recommendations are returned on the owned matching task. The account ID comes from a validated session for private API operations. List routes page by descending record ID. Job search accepts escaped title, company, and location substrings. The worker limits how many recent listings it reads for a single match request.

Discovery writes by the unique `{source, sourceId}` index. Source leases use the unique `source` index. Recent job queries combine `lastSeenAt`, withdrawal/expiry and source-status filters; matching first finds relevant source keys, then reads a bounded per-source sample by newest observation and ID using `{source, lastSeenAt, _id}`. Jobicy checks use `{source, statusCheckedAt, _id}`. Existing job records remain compatible; Mongoose creates new indexes and the source-sync collection at startup. At production scale, measure these filtered queries and adjust indexes based on observed plans.
