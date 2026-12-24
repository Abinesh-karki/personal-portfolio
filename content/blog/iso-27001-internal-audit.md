---
title: Inside a student-led ISO 27001 internal audit
description: How I audited a college’s ISMS against Clauses 4–10, and the gaps that mattered most.
date: 2026-12-24
tags: ISO/IEC 27001, Internal audit, ISMS
draft: true
---

In August 2025 I ran a student-led internal audit of a college’s Information Security Management System (ISMS). The question was simple: does the way the college manages security meet the mandatory clauses of ISO/IEC 27001:2022?

The college’s name, location and staff are left out here, as they are in the [full report](https://github.com/Abinesh-karki/iso27001-internal-audit).

## What was in scope

The audit covered Clauses 4–10, applied to:

- servers and networks
- applications and access for students, teachers and administrators
- suppliers that provide outsourced software and websites
- information security policies, processes and controls

Physical areas outside IT’s control were excluded, and so was penetration testing. This was an audit of how security is managed, not a hunt for technical vulnerabilities.

## How it worked

I defined the scope, planned the audit, then interviewed the IT Director and IT staff. I requested evidence and sent follow-up requests, then analysed what came back. The findings went through a draft and a review before the final report.

## The two major findings

**The ISMS had no defined scope.** Without a documented scope, nobody can say for certain which systems, people and suppliers the ISMS protects.

**There was no risk register and no Statement of Applicability.** The risk register records what could go wrong. The Statement of Applicability records which controls were chosen and why. Without them, controls can exist, but there is no record linking them to a risk.

## The smaller gaps

Five minor non-conformities followed. Three of them share a pattern, which is that work was happening but could not be shown:

- Awareness training ran once a year, but no records were kept.
- Backups existed, but there was no evidence that a restore had been tested.
- Roles were described in a 66-page procedure document, but how they were carried out was not recorded against it.

The other two were about independence and direction. The IT Head carried out internal audits alone, and the security objectives were purely technical, with no link to ISMS goals.

## What was working

An audit should record strengths too. Staff competence was checked before hiring, ISMS communication ran through one official channel, and multi-factor authentication was being rolled out to user accounts.

## What I would fix first

Define the scope, then build the risk register and the Statement of Applicability from it. The other fixes are easier to prioritise once those three documents exist.
