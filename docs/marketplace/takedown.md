# Skin takedown procedure

Use this procedure to remove a public skin after a security report, license complaint,
abuse report, or maintainer decision. Treat every report as untrusted evidence until
reviewed; do not execute submitted skin content while investigating.

## Command

```sh
mw-skin takedown <skin-id>
```

`<skin-id>` must be the exact registered id from `skins/index.json`.

## Admin workflow

1. **Record the report.** Create a private incident record with the skin id, source PR,
   reporter, timestamp, and alleged harm. Preserve evidence without executing the skin.
2. **Verify identity and authority.** Confirm the reporter or maintainer and the
   stated reason. Escalate legal or safety reports to the designated owner before
   taking irreversible action.
3. **Run the takedown.**

   ```sh
   mw-skin takedown <skin-id> --reason "<incident-id>: <short reason>"
   ```

   The command removes the matching entry from `skins/index.json`, clears the stale
   registry signature, and stages the unsigned index for re-signing.

4. **Re-sign and publish.** A maintainer with access to `SKIN_REGISTRY_SECRET` runs
   the approved signing job (or the equivalent local command):

   ```sh
   mw-skin registry sign --secret-env SKIN_REGISTRY_SECRET
   ```

   Never paste the signing secret into an issue, chat, PR, or shell history.

5. **Open a takedown PR.** Include the incident id, reason category, and diff of the
   removed entry. Obtain review from a second maintainer. Do not merge while the
   validator or registry verification fails.

6. **Verify the published state.** After merge, confirm:

   - `skins/index.json` no longer contains the removed id;
   - registry signature verifies with the production key id;
   - the loadable skin list excludes the removed id;
   - caches/CDNs serving the old index are invalidated.

7. **Notification.** Notify the reporter and, when appropriate and safe, the skin
   author through the contact recorded with the submission. State the decision,
   effective time, and appeal path. Do not disclose private reporter details.
   For suspected malware or credential exposure, notify security first and include
   mitigation steps rather than only the removal notice.

8. **Close the loop.** Attach verification output and notification timestamps to the
   incident record. Add any control change needed to prevent recurrence.

## Emergency takedown

For active harm, remove the entry and invalidate caches first, then complete review
and notification. Preserve the original PR and index state as evidence. Do not delete
audit logs or incident records.

## Failure handling

If `mw-skin takedown` reports an invalid index or more than one matching id, stop.
Do not hand-edit a signed index without review. Repair the fixture or registry through
a reviewed change, then rerun the command.
