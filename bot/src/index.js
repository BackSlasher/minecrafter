import {bot} from "./botty.js";
import {Vec3} from 'vec3';
import {getTools} from "./tools.js";
import {tools as tools2} from "./tools_more.js";
import {strategicBot} from "./llm/tactical.js";


// Log errors and kick reasons:
bot.on('kicked', console.log)
bot.on('error', console.log)

async function waitForBotLoad() {
  return new Promise((resolve) => {
    bot.once('spawn', () => {
      console.log('Bot has loaded and spawned (await)!');
      resolve();
    });
  });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const myTools = [
  {
    name: "LocateSelf",
    description: "Locate yourself",
    parameters: {},
    callable: (bot, {}) => {
      const user = bot.player;
      if (user) {
        return {
          head: user.entity.position.offset(0, user.entity.height, 0),
          feet: user.entity.position,
        }
      } else {
        return "not found";
      }
    }
  },
  {
    name: "LocatePlayer",
    description: "Locate another player",
    parameters: {
      "type": "object",
      "properties": {
        "username": { "type": "string" },
      },
      "required": ["username"],
    },
    callable: (bot, {username}) => {
      const user = bot.players[username];
      if (user) {
        return {
          head: user.entity.position.offset(0, user.entity.height, 0),
          feet: user.entity.position,
        }
      } else {
        return "not found";
      }
    }
  }
];

await waitForBotLoad();

const tools = getTools().concat(tools2).concat(myTools).map(o => {
  const old_callable = o.callable;
  o.callable = (...args) => old_callable(bot, ...args);
  return o;
});
const agent = new strategicBot(bot, tools, m => bot.chat(m));

bot.on('chat', async (username, message) => {
  if (username === bot.username) return;
  await agent.interact(`${username}: ${message}`);
})
