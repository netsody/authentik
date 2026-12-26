import "#elements/EmptyState";
import "#flow/FormStatic";
import "#flow/components/ak-flow-card";
import { BaseStage } from "#flow/stages/base";

import { OAuthDeviceCodeFinishChallenge } from "@goauthentik/api";

import { msg } from "@lit/localize";
import { html, PropertyValues, TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";

const SetupURL = "https://my.netsody.io/setup";
const RedirectDelayMs = 3000;

@customElement("ak-flow-provider-oauth2-code-finish")
export class DeviceCodeFinish extends BaseStage<
    OAuthDeviceCodeFinishChallenge,
    OAuthDeviceCodeFinishChallenge
> {
    #redirectTimeout?: number;

    public override firstUpdated(changedProperties: PropertyValues<this>): void {
        super.firstUpdated(changedProperties);

        this.#redirectTimeout = window.setTimeout(
            () => window.location.assign(SetupURL),
            RedirectDelayMs,
        );
    }

    public override disconnectedCallback(): void {
        window.clearTimeout(this.#redirectTimeout);
        super.disconnectedCallback();
    }

    render(): TemplateResult {
        return html`<ak-flow-card .challenge=${this.challenge}>
            <ak-empty-state icon="fas fa-check">
                <span>${msg("Device successfully authenticated.")}</span>
                <span slot="body">
                    ${msg("You will now be redirected to the Netsody Dashboard to complete the device setup.")}
                    <br />
                    <a href=${SetupURL}>
                        ${msg("Click here, if you're not redirected automatically")}
                    </a>
                </span>
            </ak-empty-state>
        </ak-flow-card>`;
    }
}

export default DeviceCodeFinish;

declare global {
    interface HTMLElementTagNameMap {
        "ak-flow-provider-oauth2-code-finish": DeviceCodeFinish;
    }
}
