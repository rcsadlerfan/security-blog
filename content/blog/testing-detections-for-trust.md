---
title: "A Detection That Has Never Been Tested Is Not a Detection You Can Trust"
date: "2026-11-30"
summary: "Detection engineering is not simply the creation and deployment of analytics. It is the ongoing process of demonstrating that an organization can identify relevant behavior through its available telemetry and deliver actionable alerts to the people responsible for responding."
category: Detection Engineering
tags:
    - SIEM
    - Validation
    - Visibility
    - MITRE ATT&CK
technologies:
    - Sigma
    - Atomic Red Team
    - CALDERA
links:
    - label: Atomic Red Team
      to: https://www.atomicredteam.io/
    - label: Apache CALDERA
      to: https://github.com/apache/caldera
pinned: false
draft: false
---
Detection engineering has become an increasingly important part of modern security operations. Organizations invest in SIEM platforms, endpoint detection and response (EDR), threat intelligence (TIP), detection content, and dedicated engineering teams to identify malicious activity across their environments. As these capabilities mature, organizations often begin measuring their detection posture through the number of deployed detections, mapped [MITRE ATT&CK](https://attack.mitre.org/) techniques, and the breadth of their monitoring coverage.

These metrics are useful, but they can create a false sense of security.

A detection being deployed doesn't mean it works. A detection mapped to an ATT&CK technique doesn't mean that technique is effectively covered. And a detection that successfully generated an alert during a test doesn't necessarily mean it will identify the activity when it occurs in the real environment.

Detection engineering should not end when a rule is written, deployed, and enabled. It should be supported by testing, evidence, and continued validation to establish that the detection performs as intended.

## Deployment Is Not Validation
Detection coverage is often measured through deployed analytics, use-case inventories, and mappings to frameworks such as MITRE ATT&CK. These are valuable tools for organizing detection capabilities, identifying gaps, prioritizing engineering efforts, and communicating coverage across an organization. ATT&CK mappings provide useful context for understanding the behaviors an organization is attempting to detect and where additional detection opportunities may exist.

However, mapped coverage alone doesn't demonstrate detection effectiveness. A detection may be deployed, mapped to a technique, and contribute to reported coverage without having been tested to determine whether it actually identifies the intended behavior.

For example, MITRE ATT&CK's [Command and Scripting Interpreter (T1059)](https://attack.mitre.org/techniques/T1059/) encompasses a broad range of interpreters, including PowerShell, Windows Command Shell, Unix Shell, Python, JavaScript, and others. An analytic mapped to T1059 may effectively detect suspicious PowerShell execution while providing no visibility into activity involving other interpreters represented by the technique.

The mapping itself remains valuable, but it doesn't necessarily reflect the breadth of behavior a detection has been validated to identify. This distinction matters when coverage metrics are used to communicate security capabilities or inform risk-based decisions. If coverage metrics suggest that a behavior is monitored when the detection has never been validated, that perception can influence incident response, risk decisions, and where additional engineering effort is allocated.

**Deployment establishes implementation. Validation provides evidence of effectiveness.**

## What Does Detection Testing Actually Prove?
Not all detection testing validates the same things. The method used determines what can actually be demonstrated, from basic rule correctness to detection of real activity within an environment.

| Testing method | What it validates | What it doesn't prove |
|---|---|---|
| **Syntax validation** | Rule structure, query syntax, and compatibility with the target platform. | That the detection matches relevant events or identifies malicious activity. |
| **Logic validation** | Detection behavior against known events, test cases, or replayed data, including expected matches and non-matches. | That the required telemetry is generated, collected, or representative of real activity. |
| **Behavioral validation** | Detection of controlled activity through the telemetry pipeline, including event generation, collection, ingestion, and analytic execution. | Detection of every variation, implementation, or execution path associated with the behavior. |

These methods are complementary. Syntax validation can identify implementation errors, logic validation can establish how an analytic behaves against known inputs, and behavioral validation can demonstrate detection of activity within a tested environment.

The appropriate level of testing depends on the detection's purpose, risk, dependencies, and the evidence needed to establish confidence in its effectiveness.

## Detection Starts with Telemetry
A detection cannot identify activity it cannot observe.

Before evaluating analytic logic, security teams must establish that the environment generates the telemetry required by the detection, collects it, and makes it available for analysis. If any of these dependencies fail, the detection may never have an opportunity to evaluate the activity.

Detection failures can occur at several points before the analytic is executed:
- **Asset visibility**: The organization doesn't know an asset exists, so it may not be monitored or onboarded
- **Telemetry generation**: The asset is known, but required auditing, logging, or instrumentation isn't enabled
- **Collection**: Events are generated but not collected or forwarded
- **Ingestion and parsing**: Events arrive but are dropped, incorrectly parsed, normalized incorrectly, or missing required fields
- **Analytic evaluation**: The telemetry is available, but the detection logic fails to match the activity

This is why asset visibility and telemetry coverage are foundational to detection engineering. An organization cannot reliably monitor assets it doesn't know it owns, and a detection cannot operate as intended if the data it depends on is unavailable.

Telemetry availability depends on both the source and its configuration. Collecting a log source doesn't necessarily mean the events or fields required by a detection are available.

| Log source | Detection dependency | Potential visibility gap |
|---|---|---|
| **Windows Security** | [Event ID 4688](https://learn.microsoft.com/windows/security/threat-protection/auditing/event-4688?utm_source=chatgpt.com) requires process creation auditing. [Command-line visibility requires additional policy configuration.](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing?utm_source=chatgpt.com) | Process creation may be logged without the command-line arguments needed by the detection. |
| **Palo Alto Traffic logs** | Network session, connection, and traffic attributes. | Threat-specific inspection information may not be available from traffic logs alone. |
| **Palo Alto Threat logs** | Threat detections and security inspection results. | Session or traffic context may require correlation with Traffic logs.| 

Telemetry validation should therefore be specific to the detection's requirements. It is not enough to confirm that a log source is onboarded or that events are appearing in the SIEM. Engineers should verify that the required event types are generated, that the necessary fields are available, and that the telemetry covers the assets where the detection is expected to operate.

Asset criticality and logging priorities may also influence telemetry requirements. Organizations with constraints around ingestion volume or cost may prioritize logging according to risk, ensuring that high-impact assets receive the telemetry coverage required to support critical detections. A domain controller, for example, may warrant broader logging coverage than a lower-risk network device.

Ultimately, **telemetry coverage is a prerequisite for detection coverage**. A detection's effectiveness cannot be evaluated independently of the data and environment it relies upon.

## Testing Has Limitations
Successful validation demonstrates that a detection worked under the conditions tested. It doesn't guarantee that every implementation, environment, or variation of the behavior will be detected.

Detection logic may rely on specific executables, command-line arguments, event sequences, or other observables. Changes to these behaviors can cause a detection to miss activity despite passing previous tests.

| Testing limitation | What it means |
|---|---|
| **Scenario coverage** | Testing a specific behavior doesn't validate every attack scenario or variation. |
| **Implementation coverage** | A detection may identify one implementation of a behavior while missing alternative tools or execution methods. |
| **Environmental coverage** | Results may not represent every system, configuration, or telemetry source in the environment. |

These limitations should be documented alongside validation results, including the tested scenario, testing method, expected and observed results, date, and known gaps.

The goal is not to prove that a detection catches every possible variation. It is to establish what it demonstrably detects, identify where coverage remains uncertain, and use that evidence to guide further testing.

## Validation Is an Ongoing Process
Detection validation is not a one-time activity. Even detections that have been successfully tested can become less effective as environments, telemetry, and adversary methodologies change.

Detection decay can occur for several reasons:
- **Adversary evolution**: Attackers modify their methodologies, tools, or execution paths, changing the observable behavior that existing detections rely on
- **Logging changes**: Auditing configurations or logging policies change, resulting in events no longer being generated
- **Schema changes**: Fields are renamed, deprecated, moved, or modified
- **Pipeline changes**: Parsing, normalization, ingestion, or routing changes affect the data available to detections
- **Indicator expiration**: IP addresses, domains, hashes, and other indicators become invalid or lose relevance over time

A detection that successfully passed validation six months ago may no longer function as intended today. Its logic may remain unchanged, but the telemetry it depends on or the behavior it was designed to identify may have changed.

For this reason, detections should be periodically revalidated and tested following relevant environmental or detection changes.

### Validation frequency should be risk-based
Not every detection warrants the same validation cadence. Testing frequency should reflect the risk associated with the detection, the behavior it covers, its dependencies, and the likelihood that its effectiveness has changed.

Factors influencing validation frequency include:

| Factor | Consideration | Example |
|---|---|---|
| **Criticality** | What is the impact if the detection fails? | A detection protecting domain controllers or privileged authentication receives more frequent validation. |
| **Risk covered** | What threat or attack path does it address? | Detections covering credential theft or lateral movement may warrant higher priority. |
| **Exposure** | How likely is the behavior to target the environment? | A publicly exposed service may warrant more frequent validation of detections associated with its exploitation. |
| **Dependencies** | How likely are its telemetry or platform dependencies to change? | A detection dependent on endpoint agent telemetry may need revalidation following an agent or logging configuration change. |
| **Previous results** | Has the detection repeatedly failed or required tuning? | A detection with recurring false negatives or frequent tuning may warrant more frequent testing. |
| **Threat evolution** | Has the behavior changed or become more relevant? | Newly observed adversary techniques may require revisiting existing detection logic and validation scenarios. |

These factors should inform a risk-based validation schedule, supplemented by revalidation when relevant changes occur to detection logic, telemetry, or the environment.

## Conclusion
Detection engineering doesn't end when an analytic is written and deployed. Confidence in a detection comes from understanding what it detects, validating the telemetry it depends on, and recognizing the limitations of that validation.

- **Deployment is not effectiveness.** Coverage mappings and enabled analytics are useful indicators, but they are not substitutes for testing.
- **Validation provides evidence, not guarantees.** Testing demonstrates detection under specific conditions, not every possible implementation or variation.
- **Detection validation must be ongoing.** Changes to telemetry, environments, detection logic, and adversary behavior can invalidate previous results.

A detection is only as trustworthy as the evidence supporting it, and that evidence needs to remain current. **A detection that has never been tested is not a detection you can trust. And a detection that was tested once is not necessarily one you can still trust today.**