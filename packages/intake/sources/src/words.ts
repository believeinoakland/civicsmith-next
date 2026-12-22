// The words a pseudonym is drawn from, one for each value of a byte. The list is never changed: a source is known to
// the team, and may be named in a published case, by the words it gave.
export const PSEUDONYM_WORDS: readonly string[] = Object.freeze(
  [
    "acorn alder almond amber anchor antler apple apron arbor arch arrow aspen aster attic autumn badge bagel",
    "balsam bamboo banjo barley basil basket beacon bead beaver beech bell bench berry birch biscuit bloom blossom",
    "bluff bonnet book boulder bowl branch brass bread breeze brick bridge brook broom bucket button cabin cactus",
    "camel candle canoe canvas canyon caramel cedar cello chalk cherry chestnut chime cider cinnamon circle citrus",
    "clay cliff clover cobalt cocoa comet compass copper coral cork cotton cove crane crater creek cricket crystal",
    "cypress daisy dawn delta desk dome dove drum dune eagle easel echo elm ember engine fable falcon feather",
    "fennel fern ferry fiddle field finch fjord flute forest fossil fountain fox frost galaxy garden garnet geyser",
    "ginger glacier glade glass globe granite grape gravel grove gull hammock harbor harp harvest hazel hedge heron",
    "hickory hill honey horizon indigo inlet iris island ivory ivy jasmine jigsaw juniper kayak kettle kite lagoon",
    "lake lantern larch lark laurel lava leaf ledge lemon lichen lilac lime linen locket lotus lumber lunar lupine",
    "lute lynx magnet mango maple marble marigold marsh meadow melon mesa mint mirror mitten moss mountain mural",
    "nectar nest nickel north nutmeg oak oasis oat ocean olive onyx opal orbit orchard otter owl oyster paddle",
    "panda paper parsley pearl pebble pecan pepper petal piano pine planet plum pocket pond poplar poppy prairie",
    "prism puffin quartz quill quilt rabbit rain raven reed ribbon ridge river robin rocket saddle saffron sage",
    "salmon sand sapphire scarf shell silver sparrow spruce star stone summit sunset thistle tulip valley violet",
  ].flatMap((line) => line.split(" ")),
);
