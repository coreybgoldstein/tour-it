import { DESTINATIONS as HOME } from "./destinations";
import { MORE_DESTINATIONS } from "./moreDestinations";
import { WORLD_DESTINATIONS } from "./worldDestinations";

/** Every trip area. The ones abroad only come up when the captain asks. */
export const DESTINATIONS = [...HOME, ...MORE_DESTINATIONS, ...WORLD_DESTINATIONS];
