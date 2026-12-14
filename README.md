
# 🎮 @benev/tact
> *from keypress to couch co-op.*

### tact is a user-input toolkit for web games.

🌐 👉 ***https://tact.benev.gg/*** 👈 *try now*  
🖱 keyboards, mice, gamepads.  
🔥 powerful enough for multiplayer games, simple enough for any app.  
🎸 users can customize keybinds with the ready-to-rock ui.  
🧬 expressive bindings json dsl.  
📡 binary streaming for multiplayer and multithreading.  
✍️ handcrafted by a human being.  

user input isn't as simple as you'd think.  
after many design iterations, tact has evolved into an elegant system that handles hard problems for you like customizability, multiplayer, and multithreading. i'm trying to give you the *"it just works"* experience.

i care about the little things. all input types are boiled down to simple numbers, and packed up into efficient binary packets for streaming across networks and web workers. mouse movement precision and accuracy is holy, so there's careful design to make it resilient in the face of encoder/decoder sampling frequency mismatches. the bindings language is an infinitely capable recursive dsl so you can remap values from funky gamepads and make ridiculously complex logical hotkey combinations.



![](https://i.imgur.com/dCAlD14.png)

![](https://i.imgur.com/IBW5Kkd.png)



<br/>

## 🎮 let's play.
> *here's the fully-featured, batteries-included, ready-for-anything web game starter pack.*

- 🍏 **install tact into your typescript project.**
    ```sh
    npm install @benev/tact@next
    ```
- 🍏 **establish your app's standard bindings.**
    ```ts
    import {asBindings} from "@benev/tact"

    const bindings = asBindings({
      jump: "Space",
      forward: "KeyW",
      look: ["accumulate", "pointer.x"],
    })
    ```
- 🍏 **let's have two presets available to the user, with one for gamepads.**
    ```ts
    import {asPresets} from "@benev/tact"

    const presets = asPresets<typeof bindings>({
      standard: {label: "⌨️standard", bindings},
      gamepad: {label: "🎮gamer", bindings: {
        jump: "gamepad.1",
        forward: ["remap", 0, -1, 0, 1, "gamepad.axis.2"],
        look: ["*", ["dt"], "gamepad.axis.3", 100],
      }},
    })
    ```
- ⚙️ **setup tact.**
    ```ts
    import {setupTact} from "@benev/tact"

    const tact = await setupTact({presets, maxPlayers: 4})
    tact.mouseKeyboard()
    tact.gamepads("gamepad")
    tact.registerElements()
    ```
    - 💡 *you can set `{maxPlayers: 1}` for a single player game.*
    - 💡 *you can pass `{namespace: "falrysk"}` if you need to run multiple games on one website.*
    - 💡 *you can provide `{labels: {"jump": "Jump!", "looking.horizontal": "Look left/right"}}` to give your bindings friendly names in the customization ui.*
    - 💡 *you can register elements manually like `customElements.define("tact-deck-falrysk", tact.elements.TactDeck)`.*
    - 💡 *you can call `tact.dispose()` to release resources.*
- 🍏 **encoding, decoding, and your game logic.**
    ```ts
    import {Players} from "@benev/tact"

    const players = new Players(bindings)

    setInterval(() => {

      // encoding.
      const buffer = tact.encodeAll()

      // decoding.
      players.decodeAll(buffer)

      for (const [playerId, inputs] of players) {

        // your game logic can read these handy input values.
        inputs.jump.value // button-like values are numbers 0 to 1.
        inputs.jump.was // previous value (to detect up/down).
        inputs.jump.sum // sum of values reported since last frame.

        inputs.forward.value
        inputs.look.sum
      }
    }, 16.67)
    ```
    - 💡 *maybe you'd like to stream the buffers over a network with [renraku](https://github.com/e280/renraku).*
    - 💡 *maybe you'd like the tact deck on the clientside and the players on the serverside.*
- 🍏 **put the `<tact-deck>` element in your html page.**
    ```html
    <tact-deck></tact-deck>
    ```
    - 💡 *or just use the sub-panels directly, `<tact-controllers>` and `<tact-customize>`.*
    - 💡 *you can customize the colors with css.*
        ```html
        <style>
          html {
            --tact-prime: aqua;
          }
        </style>
        ```
- 🎉 **you're done! your users can manage controllers and customize bindings!**



<br/>

## Simple bindings

Pass `SimpleLanguage` to `setupTact` or `setupDeck` to author shortcuts with optional modifiers and tap or hold durations in milliseconds. Each action can have multiple alternatives.

```ts
import {Players, setupTact, SimpleLanguage} from "@benev/tact"

const tact = await setupTact({
  maxPlayers: 1,
  namespace: "my-app",
  language: SimpleLanguage,
  presets: {
    keyboard: {
      label: "Keyboard",
      bindings: {
        jump: ["simple", ["Space", null, null], ["KeyJ", null, null]],
        sprint: ["simple", ["KeyW", {shift: true}, ["hold", 300]]],
      },
    },
  },
})

tact.mouseKeyboard()
tact.registerElements()

const players = new Players(tact.deck.hub.bindings)
```

Presets and saved profiles keep their original expressions. The hub exposes compiled bindings for `Players` and `Decoder`. Omit `language` to use `StandardLanguage` with existing saves. Custom languages implement `Language<E>` and use a stable, unique `name` that partitions their saved profiles and synchronization within the application namespace.

<br/>

## 🎮 get down to brass tacks.
> *for simpler apps, you can use tact's composable parts more directly.*

- ⚙️ **pov: your app isn't a game, no multiplayer, no gamepads.**  
    ```ts
    import {setupTact, Decoder} from "@benev/tact"

    const tact = await setupTact({presets, maxPlayers: 1})
    const {controller} = tact.mouseKeyboard()
    const decoder = new Decoder(bindings)
    tact.registerElements()

    setInterval(() => {
      const inputs = decoder.decode(controller.encode())

      // 🧙‍♂️ handle your inputs.
      inputs.jump.value

    }, 16.67)
    ```
    - 💡 *then the only ui you need is the `<tact-customize>` panel (also available as a sly view `CustomizeView`).*
- ⚙️ **pov: your app doesn't even want any ui, or persistence.**  
    ```ts
    import {Controller, Decoder, KeyboardSource, PointerSource, Sources} from "@benev/tact"

    const source = new Sources(new KeyboardSource(), new PointerSource())
    const controller = new Controller({bindings, source})
    const decoder = new Decoder(bindings)

    setInterval(() => {
      const inputs = decoder.decode(controller.encode())

      // 🧙‍♂️ handle your inputs.
      inputs.jump.value

    }, 16.67)
    ```



<br/>

## 🎮 bindings.
> *bindings are a little json programming language.*

- 🧬 **see [expression.ts](./s/lib/input/expression.ts) to get an idea of what's possible.**  
- 🧬 **arbitrary nesting is valid.**
    ```ts
    asBindings("KeyW")

    inputs.value // 1
    ```
    ```ts
    asBindings({
      special: {
        magic: {
          castSpell: ["*", ["mod", "shift", "alt"], "KeyR"],
        }
      }
    })

    inputs.special.magic.castSpell.value // 1
    ```
- 🧬 **you can differentiate taps versus holds on the same key.**
    ```ts
    asBindings({

      // tapping E yoinks a weapon into your inventory.
      grab: ["taps", 1, 250, "KeyE"],

      // holding E equips the weapon as your primary.
      equip: ["held", 250, "KeyE"],
    })
    ```
- 🧬 **you can "accumulate" mouse inputs accurately,** to avoid losses in sampling frequency mismatches.
    ```ts
    asBindings({
      lookX: ["accumulate", "pointer.x"],
    })

    inputs.lookX.sum // use sum instead of value.
    ```
- 🧬 **gamepads thumbstick inputs are best done with some math.**
    ```ts
    asBindings({
      forward: ["*",

        // user-customizable sensitivity,
        // equivalent with pointer-pixels-per-second.
        1234,

        // delta time factor,
        // to ensure sensitivity is framerate-independent.
        ["dt"],

        // remapping the ranges,
        // because different gamepads represent the values differently.
        ["remap", 0, -1, 0, 1, "gamepad.axis.1"],
      ],
    })
    ```



<br/>

## 🎮 cool tips.
> *the more you know.*

- 💡 **you can set a pointer source to only respond while in pointer lock.**  
    ```ts
    const {pointer} = tact.mouseKeyboard()

    pointer.allow = () => document.pointerLockElement !== null
    ```



<br/><br/>

---

👼 *https://benev.gg/*

