import { ActionType, MobileActionResponse } from '../mobileActions';
import { ActionAdapter } from './ActionAdapter';

export class BrowserActionAdapter implements ActionAdapter {
  private states = {
    flashlight: false,
    wifi: true,
  };

  async execute(type: ActionType, params: any = {}): Promise<MobileActionResponse> {
    console.log(`[BROWSER ADAPTER] Executing simulated Action: ${type}`, params);

    switch (type) {
      case ActionType.ACTION_FLASHLIGHT_ON:
        this.states.flashlight = true;
        return { type, success: true, message: "Kernel: Flashlight state set to [ACTIVE] (Simulated)." };

      case ActionType.ACTION_FLASHLIGHT_OFF:
        this.states.flashlight = false;
        return { type, success: true, message: "Kernel: Flashlight state set to [INACTIVE] (Simulated)." };

      case ActionType.ACTION_CREATE_CONTACT:
        const { firstName, lastName, phoneNumber, email } = params;
        return { 
          type, 
          success: true, 
          message: `Kernel: Contact created for **${firstName} ${lastName}** in local address book (Simulated).`,
          data: { firstName, lastName, phoneNumber, email }
        };

      case ActionType.ACTION_SEND_EMAIL:
        const { to, subject, body } = params;
        return {
          type,
          success: true,
          message: `Kernel: Dispatching encrypted mail to **${to}** via local SMTP bridge (Simulated).`,
          data: { to, subject }
        };

      case ActionType.ACTION_SHOW_LOCATION_ON_MAP:
        const { location } = params;
        return {
          type,
          success: true,
          message: `Kernel: Mapping coordinates for **${location}**. Opening system viewport (Simulated).`,
          data: { location }
        };

      case ActionType.ACTION_OPEN_WIFI_SETTINGS:
        return {
          type,
          success: true,
          message: "Kernel: Requesting system overlay for Connectivity/WiFi settings (Simulated)."
        };

      case ActionType.ACTION_CREATE_CALENDAR_EVENT:
        const { datetime, title } = params;
        return {
          type,
          success: true,
          message: `Kernel: Event **'${title}'** scheduled for ${datetime} (Simulated).`,
          data: { datetime, title }
        };

      default:
        return { type, success: false, message: "Kernel: Action type unrecognized or unsupported." };
    }
  }

  getStates() {
    return { ...this.states };
  }
}
