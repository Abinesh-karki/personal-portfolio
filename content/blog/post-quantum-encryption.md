---
title: Post-quantum encryption, and why I think we're already late
description: How the new NIST standards work, how hybrid key exchange already protects your browser, and where I'd start a migration.
date: 2026-12-09
tags: Post-quantum cryptography, Encryption, Network security
cover: /blog/post-quantum.jpg
coverAlt: Glowing padlock on a circuit board surrounded by binary code
source: https://www.linkedin.com/pulse/post-quantum-encryption-why-i-think-were-already-late-abinesh-karki-ibsvc/
---

Almost everything we do online is protected by RSA or elliptic-curve cryptography. That includes logging into a bank app, connecting to a VPN and loading a site over HTTPS. Both depend on math problems that ordinary computers can't solve in any reasonable time. In 1994, Peter Shor showed that a large enough quantum computer could solve them quickly.

Nobody has built that computer yet, and estimates of when someone will range widely. So it's fair to ask why anyone should worry now.

The reason is that encrypted traffic can be recorded today and broken later. Security people call this "harvest now, decrypt later." If someone is storing your VPN traffic in 2026 and gets a capable quantum machine in 2035, whatever was in that traffic is readable in 2035. For a chat message that probably doesn't matter. For medical records, state secrets or a company's research, it matters a great deal, because that kind of data has to stay private for decades.

Michele Mosca put it as a simple inequality. Add how long your data needs to stay secret to how long it will take you to switch algorithms. If that total is longer than the time until quantum computers arrive, you have a problem already.

## What post-quantum cryptography actually is

The name confuses people, so I'll be clear: post-quantum cryptography doesn't use quantum computers. These are normal algorithms that run on the laptops and servers we already have. What changes is the underlying math. Most of the new schemes rely on lattice problems, which nobody knows how to solve efficiently with either classical or quantum machines. Others are built only from hash functions, or from error-correcting codes that have been studied since the late 1970s.

Some candidates didn't survive the evaluation. SIKE was considered promising until 2022, when researchers broke it in about an hour on a single ordinary computer. I find that reassuring, oddly, because it shows the review process works.

## The standards exist now

NIST ran a public competition starting in 2016. In August 2024 it published the first three standards: ML-KEM (FIPS 203) for key exchange, ML-DSA (FIPS 204) for signatures, and SLH-DSA (FIPS 205), a hash-based signature scheme meant as a conservative fallback. Falcon is being standardized as FN-DSA, and in 2025 NIST picked HQC as a second key-exchange option based on different math, in case lattices turn out to have a weakness.

You're probably already using some of this. Chrome, Firefox and Cloudflare support hybrid key exchange that pairs X25519 with ML-KEM, and Signal and iMessage have both added post-quantum protection.

![How a hybrid key exchange works: the client sends an X25519 and an ML-KEM public key, the server makes two secrets and replies, the client recovers the same secrets, and both sides mix them into one session key](/blog/hybrid-key-exchange.jpg)

## The hard part is migration

Changing algorithms sounds like a config change, but in practice it rarely is. Post-quantum keys and signatures are a lot bigger than the elliptic-curve ones we use now. That makes TLS handshakes heavier and certificates larger, and small IoT devices struggle with the extra size. Cryptography also hides in firmware, old internal apps, smart cards and libraries nobody has touched in years. Most organizations couldn't tell you every place they use RSA today.

Then there's PKI. Root certificates and long-lived hardware stay in service for a decade or more. New implementations will also have bugs, and side-channel attacks on early ML-KEM code have already been published.

## Where I'd start

If I were responsible for this at a company, I'd start with an inventory of where public-key crypto is used, including inside vendor products. Then I'd rank systems by how long their data has to stay secret, because those are the ones exposed to harvest-now attacks. I'd turn on hybrid modes wherever they're available, since they stay secure as long as either algorithm holds. I'd also push vendors for their PQC timelines and test what the larger keys do to latency on the actual network before committing to anything.

The longer-term goal is crypto-agility: building systems where swapping an algorithm doesn't mean rewriting the application. We'll need that again someday, whether or not quantum computers ever show up.

I'm finishing a degree in networking and security, and this is the topic that has changed my sense of how fast "secure" can stop meaning secure.
