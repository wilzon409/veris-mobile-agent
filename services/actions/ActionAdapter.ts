import { ActionType, MobileActionResponse } from '../mobileActions';

export interface ActionAdapter {
  execute(type: ActionType, params?: any): Promise<MobileActionResponse>;
  getStates?(): any;
}
