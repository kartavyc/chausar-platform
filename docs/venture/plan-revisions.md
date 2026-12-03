# Revising a plan

Open the plan on Today and choose **Revise plan** to discuss changes in Chats, or **Edit plan** to change its wording directly. Chats also has a **Revise plan** button. Describe the correction, review the proposed differences, and choose **Apply to my plan**. Follow-up messages include the earlier requests and latest proposed changes. The discussion currently lasts while this panel is open; it is not a saved general chat thread.

Suggestions use the existing `venture.blueprint.suggest` contract. Applying them uses `venture.blueprint.update` with the exact blueprint id and digest. A stale suggestion must be generated again. The revised draft waits on Today for acceptance. Suggestions never set prices or add automation capabilities. Generic workflow titles can change; who does each step and its capabilities stay fixed. Playbook workflow steps remain fixed.

During onboarding, the owner can correct the purpose, audience and offers, and return from the profession/rules questions without losing those edits. The AI's family selection no longer replaces the owner's original description with a template sentence. Creator prompts distinguish an influencer managing their own work from an agency serving other creators. Purpose and audience are saved with the displayed plan, with model provenance only when they match the recorded model response.

The desktop bridge answers every call as plain data through `settled` and the renderer raises the refusal again with its code. This preserves codes such as `CHAT_CONSENT_REQUIRED` across Electron's context bridge, allowing the existing consent/retry UI to work.

## Prompt budget changes for review

Redundant suggestion-schema descriptions were removed. The About schema budget grows by 98 characters for nullable purpose and audience fields, and the About instructions grow by 185 characters for the one line that asks for them in the owner's own role (the About read since also proposes a way to earn, a team and a name, so this line could not be folded into an older one). Suggestion and repair input budgets each grow by 140 characters in the benchmark fixture to include the original owner intent and current workflow facts. These additions prevent template assumptions from replacing intent and constrain suggestions to supported work.
