#include "content.h"

const struct Lesson lessons[NLESSONS] = {
	{ "starting off", {
		"Two chests: C3 holds wood. Place the two pipes at D3 and E3, facing east.",
		"Press C for inventory. Select Pipe; R turns the preview. T changes its shape.",
		"Press Z. Click D3, then E3. The numbers are the execution order.",
		"Run the sequence, then click or press Space for each step. Watch the wood travel.",
		"Inspect F3 to see the wood. Undo and Clear edit a queue before it runs." }, 5 },
	{ "the generator 101", {
		"C3 is a generator. D3 is a pipe. E3 is a chipper.",
		"Press Z and queue C3, D3, E3 in that order. Run the sequence.",
		"Click or press Space to advance. A during playback toggles automatic playback.",
		"The generator makes an energy item. The pipe delivers it; the chipper stores it.",
		"Inspect a generator. Auto-output can send its item to an adjacent piece." }, 5 },
	{ "about the harvester", {
		"The harvester at E3 faces a rock at E4. It needs energy to harvest stone.",
		"Queue C3, D3, E3 and run them. The harvester consumes energy and mines one stone.",
		"Its auto-output points east, so the stone goes to the chest at F3.",
		"Pipes can carry harvested resources back to either half of your base.",
		"Select D1 or E1 and click its wood item to sell it for 24 scrap.",
		"Trees hold four wood, rocks four stone, and gold deposits three gold." }, 6 },
	{ "the chipper 101", {
		"The enemy chipper is at E6. Your energy chain is C3, D3, E3.",
		"Sequence C3, D3, E3. Press F and click E3 to fire one stored energy.",
		"The beam deals one damage to the first piece within four tiles. Allies also block it.",
		"End the turn, let player 2 pass, and repeat to destroy the opposing chipper.",
		"Build closer to reach the enemy base. Its two halves share five hit points." }, 5 }
};
const char *const descriptions[NPIECES] = {
	[EMPTY] = "",
	[BASE] = "You can route these resources back to your base to sell them, "
	    "or use them in other ways.",
	[PIPE] = "Once per turn, this piece can move an item from the inventory of an "
	    "input tile (or an item from its own inventory) into the output tile's "
	    "inventory. If the pipe cannot pass the item, it will go into the pipe's "
	    "inventory instead.",
	[GENERATOR] = "Once per turn, the generator will try to add an energy item to "
	    "its inventory. Then, if auto-output is enabled, it will attempt to move "
	    "the item in its inventory to an adjacent tile.",
	[CHEST] = "Stores four items. Pipes can draw from its inventory.",
	[HARVESTER] = "Once per turn, store all energy. Then, if this is facing a "
	    "harvestable resource, consume 1 stored energy to harvest 1 resource. "
	    "Finally, if auto-output is enabled, output 1 item from self to set output tile.",
	[CHIPPER] = "Once per turn, store all energy.\nIf at least 1 stored energy, "
	    "fire a 1 damage non-piercing beam hitting pieces up to 4 tiles away.",
	[TREE] = "A natural deposit containing four wood items.",
	[ROCK] = "A natural deposit containing four stone items.",
	[GOLD_ROCK] = "A natural deposit containing three gold items."
};
const char *const directions[4] = { "north", "east", "south", "west" };
