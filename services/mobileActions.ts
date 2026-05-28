/**
 * Veris Mobile Actions Module
 * Logic based on Google AI Edge Gallery (MobileActions.kt)
 * Simulated hardware bridge for local phone actions.
 */

import { ActionAdapter } from './actions/ActionAdapter';
import { BrowserActionAdapter } from './actions/BrowserActionAdapter';
import { CapacitorActionAdapter } from './actions/CapacitorActionAdapter';

export enum ActionType {
  ACTION_FLASHLIGHT_ON = 'ACTION_FLASHLIGHT_ON',
  ACTION_FLASHLIGHT_OFF = 'ACTION_FLASHLIGHT_OFF',
  ACTION_CREATE_CONTACT = 'ACTION_CREATE_CONTACT',
  ACTION_SEND_EMAIL = 'ACTION_SEND_EMAIL',
  ACTION_SHOW_LOCATION_ON_MAP = 'ACTION_SHOW_LOCATION_ON_MAP',
  ACTION_OPEN_WIFI_SETTINGS = 'ACTION_OPEN_WIFI_SETTINGS',
  ACTION_CREATE_CALENDAR_EVENT = 'ACTION_CREATE_CALENDAR_EVENT',
}

export interface MobileActionResponse {
  type: ActionType;
  success: boolean;
  message: string;
  data?: any;
}

class VerisMobileActions {
  private adapter: ActionAdapter;

  constructor() {
    // Basic check for Capacitor context
    const isCapacitor = typeof window !== 'undefined' && (window as any).Capacitor !== undefined;
    
    if (isCapacitor) {
      this.adapter = new CapacitorActionAdapter();
    } else {
      this.adapter = new BrowserActionAdapter();
    }
  }

  async execute(type: ActionType, params: any = {}): Promise<MobileActionResponse> {
    return await this.adapter.execute(type, params);
  }

  getStates() {
    return this.adapter.getStates ? this.adapter.getStates() : {};
  }
}

export const mobileActions = new VerisMobileActions();
