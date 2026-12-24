---
title: Rs 2.7 Crore Out the Door: What the Himalayan Bank Cyber Attack Teaches Nepal's Banking Sector
description: What happened, how the money was spread through mule accounts, and five lessons for Nepal's banks.
date: 2026-12-08
tags: Banking, Incident response, Nepal
cover: /blog/himalayan-bank.jpg
coverAlt: Rs 2.7 Crore Out the Door, next to an open padlock marked Rs
source: https://www.linkedin.com/pulse/rs-27-crore-out-door-what-himalayan-bank-cyber-attack-abinesh-karki-yrvwe/
---

Most of the cyber-fraud stories we hear in Nepal follow the same pattern: someone clicks a fake link or shares an OTP, and their own account gets emptied. The Himalayan Bank incident is different and more serious. This time the attackers worked inside the bank's systems.

## What happened

Banking Khabar reports that during a cyber attack on Kartik 13, roughly Rs 2.7 crore was moved into various accounts using Himalayan Bank's own system. The attackers gained unauthorized access to the bank's digital system, and investigators suspect an international hacker group linked to Cambodia.

The bank's response is worth noting. After spotting unusual transactions, it took its core banking system offline, which helped stop further losses. Taking core banking down is a painful decision for any bank, and in this case it probably limited the damage.

## How the money was moved

Stealing the money was only the first step. The attackers then had to move it out of reach.

They spread the funds across accounts at several banks and financial institutions. Some of those accounts only acted as conduits, and police think some holders may have received money without knowing it. This is the classic money-mule model. It breaks the trail into many small pieces that are harder to freeze before the cash disappears.

Investigators have made some progress. Two Nepali citizens have been arrested on suspicion of involvement. One of them was arrested in Birgunj after Rs 95 lakh was transferred into his account. Around Rs 45 lakh has been recovered so far. Efforts to recover the rest continue, and the final outcome isn't clear yet.

The bank is running an internal review, while police look into the accounts used, how the transfers were made, and any links to the international group.

## Five lessons for Nepal's banks

**1. Detection speed decides the size of the loss.** The losses stopped once someone noticed the abnormal activity. Every minute between the first fraudulent transfer and containment costs money. Real-time anomaly detection on outbound transfers belongs at the centre of a bank's security, not on the edges. That means flagging unusual volumes, new beneficiaries, odd hours and money quickly spreading to many accounts.

**2. Protect the inside, not just the perimeter.** When attackers act through the bank's own system, firewalls and antivirus aren't enough. Banks need privileged access management, mandatory MFA on administrative and payment paths, least-privilege roles, and maker-checker approval on high-value transfers. That way a single compromised credential can't move crores.

**3. Money mules are a shared, sector-wide problem.** The stolen funds went through accounts at several institutions. No single bank can stop that on its own. Nepal needs faster interbank fraud alerts, quicker freezing of accounts, and better KYC and behavioural screening to catch mule accounts before they're used.

**4. Incident response has to be rehearsed before it's needed.** Shutting down core banking worked here. Banks should still practise that decision through tabletop exercises with clear playbooks. Who can pull the plug? How fast? How do you tell customers and the regulator? Preparation turns panic into procedure.

**5. Forensics and transparency build trust.** Banks need stronger internal systems, better monitoring of digital transactions, tighter control over unauthorized access, and faster detection of suspicious activity. They also need to identify the root cause and close security gaps. A clear post-incident review, shared at the right level with the industry, helps every institution defend against the same playbook.

## A message to everyday account holders

If someone asks you to "receive money for them" in your account, or offers you a commission to use it, say no. You could become a link in a cross-border cybercrime chain, and you could be the one police come looking for.

## Final thought

Nepal's banking sector is going digital fast, with mobile banking, QR payments and instant transfers. That convenience is real, but attackers follow the money, and they are organised and international. Our security maturity, regulation and awareness have to grow as fast as our digital adoption.

As someone studying ethical hacking and digital investigation, I see this incident as a real-world case study of what we learn in theory: access control, monitoring, incident response and forensics. The difference is that here the cost is measured in crores.

_Note: This article is based on publicly reported information (Banking Khabar), and the investigation is still ongoing. Details may change as more facts come out._
