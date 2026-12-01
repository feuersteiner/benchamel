# Engineering on-call

Engineering on-call covers the platform: deploys, the edge network, the image CDN and DNS. Pages come from PagerDuty; acknowledge within five minutes and open an incident channel named `#inc-<yyyymmdd>-<topic>` for anything customer-visible.

Update the status page within fifteen minutes of a customer-visible incident, then every thirty minutes until it is resolved. Write a postmortem within three working days for anything that paged twice or lasted over an hour.
