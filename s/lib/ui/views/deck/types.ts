
import {loot} from "@e280/sly"
import {PlayerId} from "../../deck/types.js"
import {Hub} from "../../deck/hub.js"
import {Controls} from "../../deck/controls/controls.js"
import {ProfileSelectView} from "../profile-select/view.js"
import {Controller} from "../../../input/controller.js"

export const droppyNewPlayer = Symbol("droppyNewPlayer")

export type DraggyController = {controller: Controller}
export type DroppyPort = {playerId: PlayerId | null | typeof droppyNewPlayer}

export type ControllersDeck = {
	hub: Hub
	maxPlayers: number
	controls: Parameters<typeof ProfileSelectView>[0]["controls"] &
		Pick<Controls, "meta" | "fallbackProfileKey" | "setSelectedProfileKey"> & {
			assignments: Pick<Controls["assignments"], "assign" | "assignedProfileKeyOf">
		}
}

export type Context = {
	deck: ControllersDeck
	dnd: loot.DragAndDrops<DraggyController, DroppyPort>
}

