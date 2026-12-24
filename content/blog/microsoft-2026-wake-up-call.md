---
title: Microsoft’s 2026 Wake Up Call: Trust, Resilience, and the Cloud
description: Two big Microsoft events from 2026, a vendor compromise and an outage, and the lessons organizations can take from them.
date: 2026-11-23
tags: Cloud security, Microsoft 365, Third-party risk
cover: /blog/microsoft-2026.jpg
coverAlt: Cloud security illustration with risks, threats and challenges
source: https://www.linkedin.com/pulse/microsofts-2026-wake-up-call-trust-resilience-cloud-abinesh-karki-xqooc/
---

In the last couple of years, Microsoft has been undertaking a security campaign and a service outage, reflecting the dangers of both working with trusted partners and building our own systems.

Microsoft has detected a campaign known as Storm-0940, which is associated with a Chinese threat actor, in October 2026. Attackers exploited trusted third-party ConnectWise Cloud Backup to target Microsoft 365 environments. Microsoft indicated that ARTEX, an agentic AI tool, was used to assist in some of the activities that involved automating aspects of the operation, such as password spraying and password abuse of application permissions. It is said that over 2,250 customers' tenants were targeted.

The campaign underscores a challenging reality of cybersecurity: a vendor can wreak havoc on an organization's security by having the right permissions. A backup integration could require wide access to perform its task. If it becomes compromised or if its application identity is breached, an attacker can proceed without the familiar signs of an employee signing in, as he/she would be able to act through this trusted connection. Multifactor authentication is needed but isn't enough for all app to app connections.

Microsoft's reply was to publish threat intelligence, enhance Defender detections to include role changes, and encourage administrators to disable impacted ConnectWise integrations and evaluate service principals. While these are practical steps, organizations should consider them within a broader response: Identify all third-party applications accessing Microsoft 365, ensure that the permissions they have still need to access the data, and monitor the changes in app roles and credentials. Just as employee access should be reviewed, so should be vendor access.

A separate event was to soon challenge Microsoft's resilience. A long dormant software defect in networking gateway servers caused a huge outage in Microsoft 365 services from November 12. Microsoft blamed the incident on a change in their code in July and a decrease in gateway capacity. Waves of reconnection requests piled on as the servers were re-starting, making recovery more difficult. Microsoft has indicated that there was no cyber attack to cause the outage.

Stabilizing the service was the focus of the response. Microsoft extended email delivery timeouts to allow email messages more time to arrive, disabled automated traffic routing to provide gateway servers with time to recover and deployed a code fix. The incident also brought the concept of phishing to the forefront in this case, an attempt was made to use the confusion with the fake “Outage Notification” links as an opportunity for social engineering, illustrating how a service disruption can be a social engineering opportunity.

Though they were caused by different events, they both bring up a similar point to be resilient, the two factors of access and failure need to be controlled. Security teams should balance incorporating third-party integration with limiting privileged access, then audit and remove unused app permissions, and notify if access is granted or roles change unexpectedly. IT operations (ITOPs) teams should validate system performance in conditions of decreased capacity, traffic changes, and restart services. It's also important for organizations to have a clear message and have an established trusted status page that employees can rely on during an incident.

The October campaign by Microsoft demonstrates a familiar path to attack. This November outage demonstrated that an unnoticed fault coupled with a capacity shortage can create an extensive disruption. As a team, they remind organizations that cloud security isn't solely about intrusion. It also involves understanding who and what is in your environment, planning for failure and supporting others to remain calm when things are under pressure.

## Sources

1. [Microsoft Security Blog: Storm-0940 and ARTEX Supply Chain Compromise](https://www.microsoft.com/en-us/security/blog/2026/10/21/storm-0940-uses-artex-agentic-ai-connectwise-supply-chain-compromise/)
2. [Microsoft 365 Outage: Plain-English Summary with the Full Preliminary Incident Report](https://office-watch.com/2026/microsoft-365-outage-explained/)
3. [Microsoft Security Blog: Phishing Campaign Exploiting Microsoft 365 Outage](https://www.microsoft.com/en-us/security/blog/2026/11/16/high-volume-phishing-campaign-uses-microsoft-365-outage-lures-target-multiple-industry-sectors-2/)
4. [Associated Press: Coverage of the Microsoft 365 Global Outage](https://apnews.com/article/6376045281feb430c0b923e3a4b251c2)
