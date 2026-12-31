import { DESTINATIONS as HOME } from "./destinations";
import { WORLD_DESTINATIONS } from "./worldDestinations";

/** Every trip area. The ones abroad only come up when the captain asks. */
export const DESTINATIONS = [...HOME, ...WORLD_DESTINATIONS];
