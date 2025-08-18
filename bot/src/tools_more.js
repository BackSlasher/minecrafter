// Manually generated with LLM
import {Vec3} from "vec3";
import ItemFactory from 'prismarine-item';


export const tools = [
      {
        "name": "report_error",
        "description": "Use this function to report that a given task cannot be performed with the available tools.",
        "parameters": {
            "type": "object",
            "properties": {
                "reason": {
                    "type": "string",
                    "description": "A brief explanation of why the task is impossible."
                }
            },
            "required": ["reason"]
        },
        "callable": (bot, { reason }) => {
            // This tool doesn't interact with the bot, it's for LLM communication.
            return `Error: ${reason}`;
        }
    },
    {
        "name": "list_inventory",
        "description": "Lists all items currently in the inventory, summarized by name and count.",
        "parameters": {
            "type": "object",
            "properties": {},
            "required": []
        },
        "callable": (bot) => {
            const items = bot.inventory.items();
            if (items.length === 0) {
                return JSON.stringify({ message: "Inventory is empty." });
            }
            const summary = items.reduce((acc, item) => {
                acc[item.name] = (acc[item.name] || 0) + item.count;
                return acc;
            }, {});
            return JSON.stringify(summary);
        }
    },
    {
        "name": "get_time_of_day",
        "description": "Gets the current time of day",
        "parameters": {
            "type": "object",
            "properties": {},
            "required": []
        },
        "callable": (bot) => {
            const time = bot.time.timeOfDay;
            const str = (() => {
              if (time >= 0 && time < 12000) return "day";
              if (time >= 12000 && time < 13000) return "sunset";
              if (time >= 13000 && time < 22000) return "night";
              return "sunrise"; // Covers 22000-24000
            })();
            return {time, str};
        }
    },
    {
        "name": "creative_set_inventory_slot",
        "description": "Sets a specific inventory slot with an item. To clear a slot, omit the itemName and count. This is a creative-mode only command.",
        "parameters": {
            "type": "object",
            "properties": {
                "slot": {
                    "type": "number",
                    "description": "The inventory slot number. Hotbar is 36-44. Main inventory is 9-35."
                },
                "itemName": {
                    "type": "string",
                    "description": "The name of the item to place in the slot (e.g., 'diamond_pickaxe', 'dirt')."
                },
                "count": {
                    "type": "number",
                    "description": "The number of items to place. Defaults to 1."
                }
            },
            "required": ["slot"]
        },
        "callable": async (bot, { slot, itemName, count = 1 }) => {
            // The ItemFactory is imported at the top of the file.
            const Item = ItemFactory(bot.version);

            if (!itemName) {
                // Case 1: Clear the slot if itemName is not provided
                await bot.creative.setInventorySlot(slot, null);
                return `Slot ${slot} has been cleared.`;
            }

            // Case 2: Give/set an item
            const itemType = bot.registry.itemsByName[itemName];
            if (!itemType) {
                return `Error: Item named '${itemName}' not found.`;
            }

            const item = new Item(itemType.id, count);
            await bot.creative.setInventorySlot(slot, item);
            return `Success. Placed ${count} of ${itemName} in slot ${slot}.`;
        }
    },
    {
        "name": "place_block_at_coordinates",
        "description": "Places the block currently held in the bot's active hand at a specific set of world coordinates. Automatically finds an adjacent block to place against. Returns the new block coordinates",
        "parameters": {
            "type": "object",
            "properties": {
                "targetPosition": {
                    "type": "object",
                    "description": "The absolute {x, y, z} coordinates where the new block should be placed.",
                    "properties": { "x": { "type": "number" }, "y": { "type": "number" }, "z": { "type": "number" } },
                    "required": ["x", "y", "z"]
                }
            },
            "required": ["targetPosition"]
        },
        "callable": async (bot, { targetPosition }) => {
            const targetVec = new Vec3(targetPosition.x, targetPosition.y, targetPosition.z);

            const faceVectors = [
                new Vec3(0, 1, 0), new Vec3(0, -1, 0), new Vec3(1, 0, 0),
                new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)
            ];

            for (const faceVector of faceVectors) {
                const referencePos = targetVec.minus(faceVector);
                const referenceBlock = bot.blockAt(referencePos);

                if (referenceBlock && referenceBlock.name !== 'air') {
                    try {
                        await bot.placeBlock(referenceBlock, faceVector);
                        // Return a JSON object for consistent, safe stringification
                        return { 
                            status: "success", 
                            coordinates: referenceBlock.position.plus(faceVector),
                        };
                    } catch (err) {
                        return { status: "error", message: `Found reference block, but failed to place: ${err.message}` };
                    }
                }
            }

            return { 
                status: "error", 
                message: `Cannot place block. No adjacent block found.` 
            };
        }
    },
]
