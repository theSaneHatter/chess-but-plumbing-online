var ran = function(max) {
  return(Math.floor(Math.random() * max))
};

var rand = function(max) {
  return(Math.random() * max)
};

var clamp = function(val, min, max) {
	return Math.min(Math.max(val, min), max);
};


var ctx = document.getElementById("canvas").getContext("2d")

var hasInteracted = false;


//relic
//var grid = []
var username = Date.now();

var isMultiplayer = false;

var isDecider = false;

var userPlayer = 2;

var devMode = false;

var underToggle = false;

var chatToggle = false;

var splitTurn = 7;


var listOfPieces = ["pillar", "director", "refractor", "sand gatherer", "jailbreak", "force converter", "perfect", "pipe", "chest", "generator", "harvester", "chipper", "drill s", "smelter", "jumper", "appraiser", "mosquito", "alpha ray", "piercer", "drill m", "artillery", "cannon", "devastator", "firing array bp", "passive healer", "alloy healer", "woodcutter", "polluter"];

var p1 = {
  items: [{item: "pipe", amount: 3}, {item: "generator", amount: 1}],
  t1pool: {eco: [], weapon: []},
  t2pool: {eco: [], weapon: []},
  abilities: [],
  scrap: 40,
  isCombatBase: false,
  liquidCosts: {
  	mosquito: 0
  },
  shopPool: ["pipe", "chest", "generator", "harvester", "chipper"],
  rotationsLeft: 2
}
var p2 = {
  items: [{item: "pipe", amount: 3}, {item: "generator", amount: 1}],
  t1pool: {eco: [], weapon: []},
  t2pool: {eco: [], weapon: []},
  abilities: [],
  scrap: 20,
  liquidCosts: {
  	mosquito: 0
  },
  isCombatBase: false,
  shopPool: ["pipe", "chest", "generator", "harvester", "chipper"],
  rotationsLeft: 2
}

var sound = function(src) {
  this.sound = document.createElement("audio");
  this.sound.src = src;
  this.sound.setAttribute("preload", "auto");
  this.sound.setAttribute("controls", "none");
  this.sound.style.display = "none";
  document.body.appendChild(this.sound);
  this.play = function(){
    this.sound.play();
  }
  this.stop = function(){
    this.sound.pause();
  }
};

var playSound = function(src) {
	var s = new sound(src);
	s.play();
};

var musicHandler = {
	handleMusic: function() {
		if (this.isSwitchingMusic) {
			this.currentMusicVolume -= 0.006;
			if (this.currentSong) {
				this.currentSong.sound.volume = clamp(this.currentMusicVolume, 0, 0.999);
				console.log(this.currentMusicVolume);
			}
			if (this.newSong) {
				this.newSong.sound.volume = clamp(1 - this.currentMusicVolume, 0, 0.999);
			}
			if (this.currentMusicVolume <= 0) {
				this.currentMusicVolume = 1;
				if (this.currentSong) {
					this.currentSong.stop();
				}
				this.currentSong = this.newSong;
				this.currentSong.sound.volume = 1;
				this.isSwitchingMusic = false;
			}
		}
	},
	switchMusic: function(src) {
		this.newSong = new sound(src);
		this.newSong.play();
		this.isSwitchingMusic = true;
		this.newSong.sound.volume = 0;
		this.newSong.sound.loop = true;
	},
	isSwitchingMusic: false,
	currentMusicVolume: 1,
	currentSong: 0,
	newSong: 0
};

//assets
var music = {
	poison: "frontend/static/Assets/Music/poison.mp3",
	shipment2: "frontend/static/Assets/Music/shipment 2.mp3",
	forbiddenfruit: "frontend/static/Assets/Music/forbidden fruit.mp3",
	motor: "frontend/static/Assets/Music/motor.mp3",
	something: "frontend/static/Assets/Music/something.mp3",
	alloy: "frontend/static/Assets/Music/alloy.mp3",
	huck: "frontend/static/Assets/Music/huck.mp3"
};

/*const fileUrl = new URL("..");
console.log(fileUrl)
*/

var mx = 0
var my = 0
var md = false




//turn indicates how many cycles of [p1 goes] -> [p2 goes]
var turn = 1
//1 = first player, 2 = second player
var activePlayer = 1;




addEventListener("mousemove", function(e) {
	mx = e.offsetX;
	my = e.offsetY;
})




addEventListener("mousedown", function() {
	md = true
	if (!hasInteracted) {
		musicHandler.switchMusic(music.poison);
		hasInteracted = true;
	}
})




addEventListener("mouseup", function() {
	md = false
})




var tPress = false;
var directions = {
  z: false,
  x: false,
  c: false,
  s: false,
  a: false,
  shift: false,
  up: false,
  down: false,
  ctrl: false
};
var rotActivated = false;
var newKey = false;
var sendMessage = false;
var shift = false;
var plant = {x: 0, y: 0};
var planted = false;

async function setClipboard(text) {
  const type = "text/plain";
  const clipboardItemData = {
    [type]: text,
  };
  const clipboardItem = new ClipboardItem(clipboardItemData);
  await navigator.clipboard.write([clipboardItem]);
}

addEventListener("keydown", function(e) {
	if (!hasInteracted) {
		musicHandler.switchMusic(music.poison);
		hasInteracted = true;
	}
	if (chatToggle) {
		if (e.code.substring(0, 3) === "Key") {
			if (shift) {
				newKey = e.code.substring(3, 4).toUpperCase();
			} else {
				newKey = e.code.substring(3, 4).toLowerCase();
			}
		}
		if (e.code.substring(0, 5) === "Digit") {
			newKey = e.code.substring(5, 6);
		}
		if (e.code == "Space") {
			newKey = " ";
		}
		if (e.code == "Backspace") {
			currentMessage = currentMessage.slice(0, -1);
		}
		
		if (e.code == "Enter") {
			sendMessage = true;
		}
		if (e.code == "ShiftLeft") {
			shift = true;
		}
	} else {
		if (e.code === "KeyR") {
  		if (mode == "placing") {
  	  	if (rot == "up") {
  	    	rot = "right"
  	    } else if (rot == "left") {
  	    	rot = "up"
  	    } else if (rot == "down") {
  	    	rot = "left"
  	    } else if (rot == "right") {
  	    	rot = "down"
  	    }
  	  } else if (mode == "scan" && bonusUi == "autooutconfig") {
  	    rotActivated = true;
  	    if (rot == "up") {
  	    	rot = "right"
  	    } else if (rot == "left") {
  	    	rot = "up"
  	    } else if (rot == "down") {
  	    	rot = "left"
  	    } else if (rot == "right") {
  	    	rot = "down"
  	    }
  	  } else if (mode == "deleting") {
  	    rotActivated = true;
  	  }
  	} else if (e.code == "Escape" || e.code == "KeyQ") {
  	  mode = "none";
  	} else if (e.code == "Space") {
  	  md = true;
  	} else if (e.code === "KeyT") {
  		tPress = true;
  	} else if (e.code == "KeyZ") {
  	  directions.z = true;
  	} else if (e.code == "KeyX") {
  	  directions.x = true;
  	} else if (e.code == "KeyC") {
  	  directions.c = true;
  	} else if (e.code == "KeyS") {
  	  directions.s = true;
  	} else if (e.code == "KeyA") {
  	  directions.a = true;
  	} else if (e.code == "ShiftLeft") {
  	  directions.shift = true;
  	} else if (e.code == "ControlLeft") {
	  if (directions.ctrl) {
		directions.ctrl = false;
	  } else {
  	  	directions.ctrl = true;
	  }
  	}
  }
	if (e.code == "Semicolon") {
  		if (chatToggle) {
	      chatToggle = false;
	    } else {
	      chatToggle = true;
 	   }
  	} else if (e.code == "ArrowUp") {
  		directions.up = true;
  	} else if (e.code == "ArrowDown") {
  		directions.down = true;
  	} else if (e.code == "KeyN") {
		if (!planted) {
			planted = true;
			plant = {x: mx, y: my};
		} else {
			planted = false;
		}
	} else if (e.code == "KeyM") {
		setClipboard("x: " + Math.round(plant.x / sf) + ", y: " + Math.round(plant.y / sf) + ", w: " + Math.round((mx - plant.x) / sf) + ", h: " + Math.round((my - plant.y) / sf));
		planted = false;
	}
});




addEventListener("keyup", function(e) {
  if (e.code === "KeyT") {
  	tPress = false;
  } else if (e.code == "Space") {
    md = false;
  } else if (e.code == "KeyZ") {
    directions.z = false;
  } else if (e.code == "KeyX") {
    directions.x = false;
  } else if (e.code == "KeyC") {
    directions.c = false;
  } else if (e.code == "KeyS") {
    directions.s = false;
  } else if (e.code == "KeyA") {
    directions.a = false;
  } else if (e.code == "ShiftLeft") {
    directions.shift = false;
	shift = false;
  } else if (e.code == "ArrowUp") {
  	directions.up = false;
  } else if (e.code == "ArrowDown") {
  	directions.down = false;
  }
});












var mouseInside = function(x, y, w, h) {
	return(mx > x && mx < x + w && my > y && my < y + h)
}




/*
UNIVERSAL GRID GUIDELINES:
 - grid begins at 0, 0, and is in total 25*18 (rectangle 500 * 350),
 with spaces that are each 25 pixels * 25.
 - each platform aligns with this universal grid
 - pieces interact via the universal grid rather than by individual platforms. Pieces are all managed
 in one central array, but have their own indicator of which player owns them. they can otherwise 
 interact with eachother.
 - thats all for now :3:3:3:3:3
*/












var platforms = [];
var platform = function(x, y, w, h, level, other) {
  this.x = x;
  this.y = y;
  this.w = w;
  this.h = h;
  this.level = level;
  this.anim = false;
  this.sides = false;
  this.tiles = false;
  if (other) {
    if (other.anim) {
      this.anim = true;
      this.start = other.animStart;
      this.end = other.animEnd;
      this.time = other.animTime;
      this.t = 0;
    }

    if (other.sides) {
      this.sides = true;
      this.up = other.sides.up;
      this.down = other.sides.down;
      this.left = other.sides.left;
      this.right = other.sides.right;
    }
    
    if (other.tiles) {
      this.tiles = other.tiles;
    }
	
	if (other.costMaps) {
		this.costMaps = other.costMaps;
	}
	
	if (other.banMaps) {
		this.banMaps = other.banMaps;
		this.banMapAnimTime = 0;
	}
	
	this.returnCostAtPoint = function(x, y, piece) {
		if (this.costMaps && this.banMaps) {
			var type = 0;
			var btype = 0;
			for(var ist = 0; ist < pieceTileMaps.length; ist ++) {
				if (pieceTileMaps[ist].piece == piece) {
					type = pieceTileMaps[ist].costMap;
					btype = pieceTileMaps[ist].banMap;
				}
			}
			
			for(var ist = 0; ist < this.banMaps.length; ist ++) {
				if (this.banMaps[ist].name == btype) {
					if (activePlayer == 1) {
						for(var jst = 0; jst < this.banMaps[ist].tiles.length; jst ++) {
							if (this.banMaps[ist].tiles[jst].x == x && this.banMaps[ist].tiles[jst].y == y) {
								return ("banned");
							}
						}
					} else {
						for(var jst = 0; jst < this.banMaps[ist].tiles.length; jst ++) {
							if (this.banMaps[ist].tiles[jst].x == x && (this.h - this.banMaps[ist].tiles[jst].y + 1) == y) {
								return ("banned");
							}
						}
					}
				}
			}
			
			for(var ist = 0; ist < this.costMaps.length; ist ++) {
				if (this.costMaps[ist].name == type) {
					var a = [...this.costMaps[ist].tiles];
					var f = 0;
					if (activePlayer == 2) {
						f = a.reverse();
					} else {
						f = a;
					}
					
					return(f[y - 1]);
				}
			}
		} else {
			return false;
		}
	}
	
	this.hasOffset = false;
	this.xOffset = 0;
	this.yOffset = 0;
	
	if (other.xOffset) {
		this.hasOffset = true;
		this.xOffset = other.xOffset;
	}
	
	if (other.yOffset) {
		this.hasOffset = true;
		this.yOffset = other.yOffset;
	}
	
	this.hasSymbols = false;
	this.symbols = [];
	
	if (other.symbols) {
		this.hasSymbols = true;
		this.symbols = other.symbols;
	}
  }


  //creating the grid, 0 means empty space.
  this.grid = [];
  this.under = [];
  this.sand = [];
  for(var i = 0; i < w; i++) {
    this.grid.push([]);
    for(var j = 0; j < h; j++) {
      this.grid[i].push(0);
    }
  }
  for(var i = 0; i < w; i++) {
    this.under.push([]);
    for(var j = 0; j < h; j++) {
      this.under[i].push(0);
    }
  }
  for(var i = 0; i < w; i++) {
    this.sand.push([]);
    for(var j = 0; j < h; j++) {
      this.sand[i].push(3);
    }
  }
};

var pieceTileMaps = [{piece: "pipe", costMap: "logistics", banMap: "standard"},
	{piece: "generator", costMap: "production", banMap: "standard"},
	{piece: "harvester", costMap: "production", banMap: "standard"},
	{piece: "chest", costMap: "logistics", banMap: "restrictive"},
	{piece: "chipper", costMap: "logistics", banMap: "standard"},
	{piece: "drill s", costMap: "production", banMap: "standard"},
	{piece: "smelter", costMap: "logistics", banMap: "restrictive"},
	{piece: "woodcutter", costMap: "production", banMap: "restrictive"},
	{piece: "appraiser", costMap: "logistics", banMap: "restrictive"},
	{piece: "jumper", costMap: "logistics", banMap: "restrictive"},
	{piece: "passive healer", costMap: "logistics", banMap: "restrictive"},
	{piece: "alloy healer", costMap: "logistics", banMap: "restrictive"},
	{piece: "polluter", costMap: "logistics", banMap: "heavily restrictive"},
	{piece: "director", costMap: "logistics", banMap: "restrictive"},
	{piece: "pillar", costMap: "expensive", banMap: "restrictive"},
	{piece: "piercer", costMap: "production", banMap: "standard"},
	{piece: "alpha ray", costMap: "production", banMap: "standard"},
	{piece: "firing array bp", costMap: "logistics", banMap: "standard"},
	{piece: "mosquito", costMap: "logistics", banMap: "restrictive"},
	{piece: "sand gatherer", costMap: "logistics", banMap: "standard"},
	{piece: "devastator", costMap: "expensive", banMap: "restrictive"},
	{piece: "cannon", costMap: "logistics", banMap: "standard"},
	{piece: "drill m", costMap: "logistics", banMap: "standard"},
	{piece: "artillery", costMap: "logistics", banMap: "standard"},
	{piece: "jailbreak", costMap: "expensive", banMap: "restrictive"},
	{piece: "perfect", costMap: "logistics", banMap: "heavily restrictive"},
	{piece: "force converter", costMap: "production", banMap: "heavily restrictive"},
	{piece: "refractor", costMap: "production", banMap: "standard"},];

//for repackage gear rotation animation
var globalRRot = 0;
platform.prototype.render = function() {
  var ox = 0;
  var oy = 0;
  if (this.anim) {
    ox = (this.end.x - this.start.x) * (this.t / this.time);
    oy = (this.end.y - this.start.y) * (this.t / this.time);

    if (this.t < this.time) {
      this.t ++;
    }
    
  }
  if (this.hasOffset) {
  	ox += this.xOffset;
	oy += this.yOffset;
  }
  this.x += ox;
  this.y += oy;
  
  ctx.fillStyle = "rgb(90, 30, 0)";
  var boardOffset = 12.5;
  if (!this.sides) {
    ctx.fillRect((this.x * 25 * sf) - boardOffset * sf, (this.y * 25 * sf) - boardOffset * sf, (this.w * 25 * sf) + (boardOffset * 2) * sf, (this.h * 25) * sf + (boardOffset * 2) * sf);
  } else {
    if (this.up) {
      ctx.beginPath();
      ctx.moveTo((this.x * 25) * sf, (this.y * 25) * sf);
      ctx.lineTo(((this.x + this.w) * 25) * sf, ((this.y) * 25) * sf);
      if (this.right) {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, ((this.y) * 25 - boardOffset) * sf);
      } else {
        ctx.lineTo(((this.x + this.w) * 25) * sf, ((this.y) * 25 - boardOffset) * sf);
      }
      if (this.left) {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, (this.y * 25 - boardOffset) * sf);
      } else {
        ctx.lineTo((this.x * 25) * sf, (this.y * 25 - boardOffset) * sf);
      }
      ctx.fill();
    }

    if (this.down) {
      ctx.beginPath();
      ctx.moveTo((this.x * 25) * sf, ((this.y + this.h) * 25) * sf);
      ctx.lineTo(((this.x + this.w) * 25) * sf, ((this.y + this.h) * 25) * sf);
      if (this.right) {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      } else {
        ctx.lineTo(((this.x + this.w) * 25) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      }
      if (this.left) {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      } else {
        ctx.lineTo((this.x * 25) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      }
      ctx.fill();
    }

    if (this.left) {
      ctx.beginPath();
      ctx.moveTo((this.x * 25) * sf, (this.y * 25) * sf);
      ctx.lineTo((this.x * 25) * sf, ((this.y + this.h) * 25) * sf);
      if (this.down) {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      } else {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, ((this.y + this.h) * 25) * sf);
      }
      if (this.up) {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, (this.y * 25 - boardOffset) * sf);
      } else {
        ctx.lineTo((this.x * 25 - boardOffset) * sf, (this.y * 25) * sf);
      }
      ctx.fill();
    }

    if (this.right) {
      ctx.beginPath();
      ctx.moveTo(((this.x + this.w) * 25) * sf, (this.y * 25) * sf);
      ctx.lineTo(((this.x + this.w) * 25) * sf, ((this.y + this.h) * 25) * sf);
      if (this.down) {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, ((this.y + this.h) * 25 + boardOffset) * sf);
      } else {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, ((this.y + this.h) * 25) * sf);
      }
      if (this.up) {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, (this.y * 25 - boardOffset) * sf);
      } else {
        ctx.lineTo(((this.x + this.w) * 25 + boardOffset) * sf, (this.y * 25) * sf);
      }
      ctx.fill();
    }
  }
  for(var ist = 0; ist < this.w; ist ++) {
    for(var jst = 0; jst < this.h; jst ++) {
      if ((Math.round(this.x - ox) + ist + ((Math.round(this.y - oy) + jst) % 2)) % 2 == 1) {
        ctx.fillStyle = "rgb(130, 50, 20)";
      } else {
        ctx.fillStyle = "rgb(240, 200, 140)";
      }
      ctx.fillRect(((this.x + ist) * 25) * sf, ((this.y + jst) * 25) * sf, 25 * sf, 25 * sf);
      if (this.under[ist][jst] && underToggle) {
        this.under[ist][jst].draw((this.x + ist) * 25, (this.y + jst) * 25);
      }
	  if (this.sand[ist][jst] < 3) {
	  	  ctx.strokeStyle = "rgb(100, 100, 100)";
		  ctx.lineWidth = 2 * sf;
		  ctx.strokeRect(((this.x + ist) * 25) * sf, ((this.y + jst) * 25) * sf, 25 * sf, 25 * sf);
		  if (this.sand[ist][jst] < 2) {
		  	  ctx.beginPath();
			  ctx.moveTo(((this.x + ist) * 25 + 12.5) * sf, ((this.y + jst) * 25) * sf);
			  ctx.lineTo(((this.x + ist) * 25 + 12.5) * sf, ((this.y + jst) * 25 + 25) * sf);
			  ctx.stroke();
			  if (this.sand[ist][jst] == 0) {
			  	  ctx.beginPath();
				  ctx.moveTo(((this.x + ist) * 25) * sf, ((this.y + jst) * 25 + 12.5) * sf);
				  ctx.lineTo(((this.x + ist) * 25 + 25) * sf, ((this.y + jst) * 25 + 12.5) * sf);
				  ctx.stroke();
			  }
		  }
	  }
    }
  }


var separatePieces = [];

  for(var ist = 0; ist < this.w; ist ++) {
    for(var jst = 0; jst < this.h; jst ++) {
      if (this.grid[ist][jst]) {
        var p = this.grid[ist][jst];
		if (p.drawOnTop) {
			separatePieces.push({piece: p, ist: ist, jst: jst});
		} else {
			var tox = 0;
			var toy = 0;
			if (p.hasDrawOffset) {
				tox = p.drawOffset.x;
				toy = p.drawOffset.y;
			}
	        p.draw(((this.x + ist) * 25) + tox, ((this.y + jst) * 25) + toy);
	        var x = (this.x + ist) * 25 + tox;
	        var y = (this.y + jst) * 25 + toy;
	        if (p) {
	          if (p.isRepackaging) {
	            ctx.fillStyle = "rgba(170, 170, 170, 0.8)";
	            ctx.beginPath();
	            var a = globalRRot;
	            for(var gomb = 0; gomb < 26; gomb ++) {
	              var mult = 6 - (Math.round((gomb - 1) / 2) % 2) * 2;
	              if (gomb == 1) {
	                ctx.moveTo((x + 25 + Math.cos(a) * mult) * sf, (y + Math.sin(a) * mult) * sf);
	              } else {
	                ctx.lineTo((x + 25 + Math.cos(a) * mult) * sf, (y + Math.sin(a) * mult) * sf);
	              }
	              if (gomb % 2 == 0) {
	                a += Math.PI * (-1 / 6);
	              }
	            }
	            ctx.arc((x + 25) * sf, y * sf, 2 * sf, 0, Math.PI * 2, false);
	            ctx.fill();
	          }
			  if (p.isActivating) {
				p.activationTime ++;
				  p.actionDraw(p.activationTime, ((this.x + ist) * 25), ((this.y + jst) * 25));
			  }
	        }
		}
      }
    }
  }
  
  for(var aaa = 0; aaa < separatePieces.length; aaa++) {
	var p = separatePieces[aaa].piece;
	  var ist = separatePieces[aaa].ist;
	  var jst = separatePieces[aaa].jst;
  	var tox = 0;
	var toy = 0;
	if (p.hasDrawOffset) {
		tox = p.drawOffset.x;
		toy = p.drawOffset.y;
	}
    p.draw(((this.x + ist) * 25) + tox, ((this.y + jst) * 25) + toy);
    var x = (this.x + ist) * 25 + tox;
    var y = (this.y + jst) * 25 + toy;
    if (p) {
      if (p.isRepackaging) {
        ctx.fillStyle = "rgba(170, 170, 170, 0.8)";
        ctx.beginPath();
        var a = globalRRot;
        for(var gomb = 0; gomb < 26; gomb ++) {
          var mult = 6 - (Math.round((gomb - 1) / 2) % 2) * 2;
          if (gomb == 1) {
            ctx.moveTo((x + 25 + Math.cos(a) * mult) * sf, (y + Math.sin(a) * mult) * sf);
          } else {
            ctx.lineTo((x + 25 + Math.cos(a) * mult) * sf, (y + Math.sin(a) * mult) * sf);
          }
          if (gomb % 2 == 0) {
            a += Math.PI * (-1 / 6);
          }
        }
        ctx.arc((x + 25) * sf, y * sf, 2 * sf, 0, Math.PI * 2, false);
        ctx.fill();
      }
	  if (p.isActivating) {
		p.activationTime ++;
		  p.actionDraw(p.activationTime, ((this.x + ist) * 25), ((this.y + jst) * 25));
	  }
    }
  }
  
  if (this.hasSymbols) {
  	for(var ist = 0; ist < this.symbols.length; ist ++) {
  		renderShape({x: ((this.x + this.symbols[ist].x) * 25 - 12.5), y: ((this.y + this.symbols[ist].y) * 25 - 12.5), type: this.symbols[ist].type, size: this.symbols[ist].size, other: this.symbols[ist].other});
  	}
  }
  
  if (this.banMaps && mode == "placing" && itemSelected != "none") {
	  if (activePlayer == 1) {
	    currentItems = p1.items;
	  } else {
	    currentItems = p2.items;
	  }
	  if (currentItems[itemSelected - 1]) {
	  	var piece = currentItems[itemSelected - 1].item;
	  }
	  
	  var a = 0;
	  for(var ist = 0; ist < pieceTileMaps.length; ist ++) {
	  	if (pieceTileMaps[ist].piece == piece) {
			a = pieceTileMaps[ist];
		}
	  }
      var banMap = 0;  
	  for(var ist = 0; ist < this.banMaps.length; ist ++) {
	  	if (this.banMaps[ist].name == a.banMap) {
			banMap = this.banMaps[ist].tiles;
		}
	  }
		  
	  this.banMapAnimTime += 0.075;
	  var animMod = Math.sin(this.banMapAnimTime) * 0.2;
  	  ctx.fillStyle = "rgba(255, 50, 50, " + (0.4 + animMod * 0.5) + ")";
	  ctx.strokeStyle = "rgba(255, 50, 50, " + (0.8 + animMod) + ")";
	  
	  var temp = [];
	  
	  if (activePlayer == 2) {
		for(var ist = 0; ist < banMap.length; ist ++) {
			temp.push({x: banMap[ist].x, y: (this.h - banMap[ist].y + 1)});
		}
	  } else {
	  	temp = banMap;
	  }
	  
	  for(var ist = 0; ist < temp.length; ist ++) {
	  	ctx.fillRect((this.x + temp[ist].x - 1) * 25 * sf, (this.y + temp[ist].y - 1) * 25 * sf, 25 * sf, 25 * sf);
		ctx.strokeRect((this.x + temp[ist].x - 1) * 25 * sf, (this.y + temp[ist].y - 1) * 25 * sf, 25 * sf, 25 * sf);
	  }
	
  }
  
  this.x -= ox;
  this.y -= oy;
};

/*need to do:
 - make it work with composites
 - make every piece have a thingy
 - make more thingies for different pieces
 - make thingies for when the board expands
*/


var accessPoint = function(x, y, level) {
  var result = null;
  if (Math.round(x) == x && Math.round(y) == y) {
	  if (level) {
	    for (var i = 0; i < platforms.length; i++) {
	      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y && level == platforms[i].level && !platforms[i].anim) {
	        var ox = x - platforms[i].x;
	        var oy = y - platforms[i].y;
	        result = platforms[i].grid[ox - 1][oy - 1];
	      }
	    }
	  } else {
	    for (var i = 0; i < platforms.length; i++) {
	      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y && !platforms[i].anim) {
			  var ox = x - platforms[i].x;
	        var oy = y - platforms[i].y;
	        result = platforms[i].grid[ox - 1][oy - 1];
	      }
	    }
	  }
  }
  return(result)
};

var accessUnder = function(x, y, level) {
  var result = null;
  if (level) {
    for (var i = 0; i < platforms.length; i++) {
      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y && level == platforms[i].level) {
        var ox = x - platforms[i].x;
        var oy = y - platforms[i].y;
        result = platforms[i].under[ox - 1][oy - 1];
      }
    }
  } else {
    for (var i = 0; i < platforms.length; i++) {
      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y) {
        var ox = x - platforms[i].x;
        var oy = y - platforms[i].y;
        result = platforms[i].under[ox - 1][oy - 1];
      }
    }
  }
  return(result);
}

var accessSand = function(x, y, level) {
  var result = null;
  if (Math.round(x) == x && Math.round(y) == y) {
	  if (level) {
	    for (var i = 0; i < platforms.length; i++) {
	      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y && level == platforms[i].level && !platforms[i].anim) {
	        var ox = x - platforms[i].x;
	        var oy = y - platforms[i].y;
	        result = platforms[i].sand[ox - 1][oy - 1];
	      }
	    }
	  } else {
	    for (var i = 0; i < platforms.length; i++) {
	      if (platforms[i].x < x && platforms[i].x + platforms[i].w >= x && platforms[i].y < y && platforms[i].y + platforms[i].h >= y && !platforms[i].anim) {
			  var ox = x - platforms[i].x;
	        var oy = y - platforms[i].y;
	        result = platforms[i].sand[ox - 1][oy - 1];
	      }
	    }
	  }
  }
  return(result)
};




var getPlatform = function(x, y) {
  var result = null;
  for (var i = 0; i < platforms.length; i++) {
    if (platforms[i].x <= x && platforms[i].x + platforms[i].w >= x && platforms[i].y <= y && platforms[i].y + platforms[i].h >= y) {
      result = platforms[i]
    }
  }
  return(result)
};




var getCoordsOnPlatform = function(x, y) {
  var result = null;
  for (var i = 0; i < platforms.length; i++) {
    if (platforms[i].x <= x && platforms[i].x + platforms[i].w >= x && platforms[i].y <= y && platforms[i].y + platforms[i].h >= y) {
      var ox = x - platforms[i].x;
      var oy = y - platforms[i].y;
      result = {x: ox, y: oy, platform: platforms[i]}
    }
  }
  return(result)
};




var debugPrint = function(piece) {
  if (piece) {
    if (piece.inventory) {
      return("Type: " + piece.type + ", X: " + piece.x + ", Y: " + piece.y + ", inventory size:" + piece.inventory.length);
    } else {
      return("Type: " + piece.type + ", X: " + piece.x + ", Y: " + piece.y + ", inventory: No inventory")
    }
  } else {
    return("nothing here :3 *cums*");
  }
}



//x, y, size, time, properties (color, shape, velocity (mx, my), text, end (shrink))

var particles = [];
var particle = function(x, y, size, time, properties) {
  this.x = x;
  this.y = y;
  this.size = size;
  this.t = 0;
  this.time = time;
  this.properties = properties;

  this.end = "none";


  if (this.properties.color) {
    this.color = this.properties.color;
  } else {
    this.color = "rgb(0, 0, 0)";
  }
  if (this.properties.shape) {
    this.shape = this.properties.shape;
  }
  if (this.properties.velocity) {
    this.moves = true;
    this.mx = this.properties.velocity.mx;
    this.my = this.properties.velocity.my;
  } else {
    this.moves = false;
  }
  if (this.properties.text) {
    this.text = this.properties.text;
  }
  if (this.properties.end) {
  	this.end = this.properties.end;
  }
  
  if (this.end == "shrink") {
  	this.originalSize = size;
  }



  this.canDie = false;
};




particle.prototype.lol = function() {
  this.t ++;
  if (this.t >= this.time) {
    this.canDie = true;
  }
  if (this.moves) {
    this.x += this.mx;
    this.y += this.my;
  }
  
  if (this.end == "shrink") {
  	this.size = this.originalSize * (1 - (this.t / this.time));
	if (this.size < 0) {
		this.size = 0;
	}
  }
  
  if (this.shape) {
    if (this.shape == "circle") {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x * sf, this.y * sf, this.size / 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
    } else if (this.shape == "rectangle") {
      ctx.fillStyle = this.color;
      ctx.fillRect((this.x - this.size / 2) * sf, (this.y - this.size / 2) * sf, this.size * sf, this.size * sf);
    } else if (this.shape == "text") {
      ctx.fillStyle = this.color;
      ctx.textAlign = "center";
      ctx.font = (this.size * sf) + "px Courier New";
      ctx.fillText(this.text, this.x * sf, this.y * sf);
    }
  }
};




particle.prototype.die = function() {
  if (this.canDie) {
    particles.splice(particles.indexOf(this), 1);
  }
};




var piece = function(x, y, type, variant, direction, player, level) {
	this.health = 1;
	this.x = x
  this.y = y
  this.type = type
  this.variant = variant
  this.direction = direction
  this.player = player;
  this.level = level;

  this.hasBeenDamaged = false;
	
  this.renderOnTop = false;
  this.drawOffset = {x: 0, y: 0};
  this.hasDrawOffset = false;
	
  this.isActivating = false;
  this.activationTime = 0;
  
  this.demolish = function() {
    this.die();
  };
  
  this.erase = function() {
  	var t = getCoordsOnPlatform(this.x, this.y);
	t.platform.grid[t.x - 1][t.y - 1] = 0;
  }
  
  // {type: "", effect: +- amount, threshold: amount/0/false}
  this.damageModifiers = [];
  
  this.finalDamage = function(dmg, type) {
  	var tempMods = [];
	var hasGlass = false;
	if (this.inventory) {
		for(var pn = 0; pn < this.inventory.length; pn ++) {
			if (this.inventory[pn] == "glass") {
				hasGlass = true;
			}
		}
	}
	if (hasGlass) {
		tempMods.push({type: "beam", effect: -1, threshold: 2});
	}
	for(var pn = 0; pn < this.damageModifiers.length; pn ++) {
		if (this.damageModifiers[pn].type == type || this.damageModifiers[pn].type == "all") {
			if (this.damageModifiers[pn].threshold) {
				if (dmg >= this.damageModifiers[pn].threshold) {
					dmg += this.damageModifiers[pn].effect;
				}
			}
			
			if (this.damageModifiers[pn].set) {
				dmg = this.damageModifiers[pn].amount;
			}
			
			if (this.damageModifiers[pn].cap) {
				if (dmg >= this.damageModifiers[pn].amount) {
					dmg = this.damageModifiers[pn].amount;
				}
			}
		}
	}
	
	for(var pn = 0; pn < tempMods.length; pn ++) {
		if (tempMods[pn].type == type || tempMods[pn].type == "all") {
			if (tempMods[pn].threshold) {
				if (dmg >= tempMods[pn].threshold) {
					dmg = dmg + tempMods[pn].effect;
				}
			}
			
			if (tempMods[pn].set) {
				dmg = tempMods[pn].amount;
			}
			
			if (tempMods[pn].cap) {
				if (dmg > tempMods[pn].amount) {
					dmg = tempMods[pn].amount;
				}
			}
		}
	}
	
	if (this.hasDamageModifier) {
		return(this.modifyDamage(dmg));
	}
	return(dmg);
	
  };
  
  this.continueBeam = function(dmg, direction, cdist, range, sourcePlayer) {
	var stopsBeam = false;
	if (this.inventory) {
		for(var gilbo = 0; gilbo < this.inventory.length; gilbo ++) {
			if (this.inventory[gilbo] == "glass") {
				stopsBeam = true;
				console.log("alksdjf");
			}
		}
	}
  	this.takeDamage(dmg, "beam", sourcePlayer);
	if (!stopsBeam) {
		for(var gilbo = 1; gilbo <= range; gilbo ++) {
			var t = accessPoint(this.x + direction.x * gilbo, this.y + direction.y * gilbo);
			if (t) {
				return(t.continueBeam(dmg, direction, cdist + gilbo, range - gilbo, sourcePlayer));
			}
		}
		return(cdist + range);
	} else {
		return(cdist);
	}
  }
  
  this.takeDamage = function(dmg, type, sourcePlayer) {
	  this.hasBeenDamaged = true;
	  dmg = this.finalDamage(dmg, type);
	  console.log(dmg);
	  if (this.player == 1 && sourcePlayer == 2 && p2.isCombatBase) {
	  	if (this.isBase) {
			p2.scrap += 20 * dmg;
		} else {
			p2.scrap += 8 * dmg;
		}
	  }
	  
	  if (this.player == 2 && sourcePlayer == 1 && p1.isCombatBase) {
	  	if (this.isBase) {
			p1.scrap += 20 * dmg;
		} else {
			p1.scrap += 8 * dmg;
		}
	  }
	  if (this.hasCompositeHealth) {
	    console.log("holy fuck");
	    this.compositeTakeDamage(dmg);
	  } else if (this.health) {
	    this.health -= dmg;
	    if (this.health <= 0) {
	      console.log("death!")
	      this.die();
	    }
	  }
	};
  
  this.hasDamageModifier = false;
  this.modifyDamage;




  this.repackage = function() {
    this.isRepackaging = true;
  }




  this.isRepackaging = false;


  this.pushItem = function(item) {
    if (this.hasCompositeInventory) {
		return this.compositeInventoryPush(item);
	}
	if (this.inventory) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(item);
        return true;
      }
    }
    return false;
  }




  //defining special stuff




  if (this.type == "devastator") {
  	this.energy = 0;
    this.inventory = [];
    this.inventorySize = 5;
    this.hasEot = true;
    this.hasAction = true;
    this.drawingAction = false;
    this.health = 4;

	
	this.distanceShot = 8;

    this.action = function() {
      console.log("yes")
      if (this.energy >= 5) {
        this.energy -= 5;
        this.drawingAction = true;
        if (this.direction == "up") {
          for(var dw = 0; dw < 8; dw ++) {
            var t = accessPoint(this.x, this.y - dw - 1, this.level);
            if (t) {
              this.distanceShot = t.continueBeam(3, {x: 0, y: -1}, dw + 1, 8 - dw - 1, this.player) - 1;
			  break;
            }
          }
        } else if (this.direction == "down") {
          for(var dw = 0; dw < 8; dw ++) {
            var t = accessPoint(this.x, this.y + dw + 1, this.level);
            if (t) {
              this.distanceShot = t.continueBeam(3, {x: 0, y: 1}, dw + 1, 8 - dw - 1, this.player) - 1;
			  break;
            }
          }
        } else if (this.direction == "left") {
          for(var dw = 0; dw < 8; dw ++) {
            var t = accessPoint(this.x - dw - 1, this.y, this.level);
            if (t) {
              this.distanceShot = t.continueBeam(3, {x: -1, y: 0}, dw + 1, 8 - dw - 1, this.player) - 1;
			  break;
            }
          }
        } else {
          for(var dw = 0; dw < 8; dw ++) {
            var t = accessPoint(this.x + dw + 1, this.y, this.level);
            if (t) {
              this.distanceShot = t.continueBeam(3, {x: 1, y: 0}, dw + 1, 8 - dw - 1, this.player) - 1;
			  break;
            }
          }
        }
      }
    };




    this.actionDraw = function(time, x, y) {
      if (this.drawingAction) {
        var angle;
        if (this.direction == "up") {
          angle = -Math.PI / 2;
        } else if (this.direction == "down") {
          angle = Math.PI / 2;
        } else if (this.direction == "left") {
          angle = Math.PI;
        } else {
          angle = 0;
        }
        if (time < 45) {
          var altAngle = angle + rand(Math.PI * 0.2) - Math.PI * 0.1;
          particles.push(new particle(x + 12.5 + Math.cos(angle) * 12.5 + Math.cos(altAngle) * 5 + ran(5), y + 12.5 + Math.sin(angle) * 12.5 + Math.sin(altAngle) * 5 + ran(5), 8, 45, {shape: "circle", color: "rgba(120, 220, 230, 0.3)", velocity: {mx: Math.cos(altAngle) * 4, my: Math.sin(altAngle) * 4}}));
        } else if (time < 90) {
		  var dist = this.distanceShot * 25;
          ctx.fillStyle = "rgba(120, 220, 230, 0.5)";
          if (this.direction == "up") {
            ctx.fillRect((x + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y - dist) * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "down") {
            ctx.fillRect((x + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y + 25) * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "left") {
            ctx.fillRect((x - dist) * sf, (y + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf);
          } else {
            ctx.fillRect((x + 25) * sf, (y + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf);
          }




          ctx.fillStyle = "rgba(80, 140, 155, 0.8)";
          if (this.direction == "up") {
            ctx.fillRect((x + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y - dist) * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "down") {
            ctx.fillRect((x + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y + 25) * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "left") {
            ctx.fillRect((x - dist) * sf, (y + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf);
          } else {
            ctx.fillRect((x + 25) * sf, (y + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf);
          }
        } else if (time < 135) {
          var alpha = (135 - time) / 90;




          ctx.fillStyle = "rgba(120, 220, 230, " + alpha + ")";
          if (this.direction == "up") {
            ctx.fillRect((x + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y - dist) * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "down") {
            ctx.fillRect((x + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y + 25) * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "left") {
            ctx.fillRect((x - dist) * sf, (y + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf);
          } else {
            ctx.fillRect((x + 25) * sf, (y + 3 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (19 - Math.sin(time * Math.PI / 6) * 5) * sf);
          }




          ctx.fillStyle = "rgba(80, 140, 155, " + (alpha * 1.6) + ")";
          if (this.direction == "up") {
            ctx.fillRect((x + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y - dist) * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf, dist * sf);
          } else if (this.direction == "down") {
            ctx.fillRect((x + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, (y + 25) * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf, 200 * sf);
          } else if (this.direction == "left") {
            ctx.fillRect((x - dist) * sf, (y + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf);
          } else {
            ctx.fillRect((x + 25) * sf, (y + 8 + Math.sin(time * Math.PI / 6) * 2.5) * sf, dist * sf, (9 - Math.sin(time * Math.PI / 6) * 5) * sf);
          }
        }
		if (this.activationTime >= 235) {
			this.isActivating = false;
			this.activationTime = 0;
		}
      }
    }




    this.hasDoneEot = false;
    this.eot = function() {
		this.hasDoneEot = true;
      	for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
        }
    };




    this.eotDraw = function(x, y) {
      particles.push(new particle(x + ran(25), y + ran(25), 5 + rand(2), 4, {shape: "circle", color:"rgb(255, 255, 0)"}));
    }




    this.draw = function(x, y) {
      if (this.direction == "up") {
        ctx.fillStyle = "rgb(70, 40, 160)";
        ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 3) * sf);
        ctx.lineTo((x + 22) * sf, (y + 3) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 22) * sf);
        ctx.lineTo((x + 8) * sf, (y + 22) * sf);
        ctx.lineTo((x + 8) * sf, (y + 16) * sf);
        ctx.lineTo((x + 3) * sf, (y + 10) * sf);
        ctx.fill();
        ctx.moveTo((x + 22) * sf, (y + 22) * sf);
        ctx.lineTo((x + 17) * sf, (y + 22) * sf);
        ctx.lineTo((x + 17) * sf, (y + 16) * sf);
        ctx.lineTo((x + 22) * sf, (y + 10) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(0, 0, 230)";
        ctx.beginPath();
        ctx.moveTo((x + 6) * sf, (y + 3) * sf);
        ctx.lineTo((x + 18) * sf, (y + 3) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 10) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 22) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.stroke();
      } else if (this.direction == "down") {
        ctx.fillStyle = "rgb(70, 40, 160)";
        ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 22) * sf);
        ctx.lineTo((x + 22) * sf, (y + 22) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 3) * sf);
        ctx.lineTo((x + 8) * sf, (y + 3) * sf);
        ctx.lineTo((x + 8) * sf, (y + 9) * sf);
        ctx.lineTo((x + 3) * sf, (y + 15) * sf);
        ctx.fill();
        ctx.moveTo((x + 22) * sf, (y + 3) * sf);
        ctx.lineTo((x + 17) * sf, (y + 3) * sf);
        ctx.lineTo((x + 17) * sf, (y + 9) * sf);
        ctx.lineTo((x + 22) * sf, (y + 15) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(0, 0, 230)";
        ctx.beginPath();
        ctx.moveTo((x + 6) * sf, (y + 22) * sf);
        ctx.lineTo((x + 18) * sf, (y + 22) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 15) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.stroke();
      } else if (this.direction == "left") {
        ctx.fillStyle = "rgb(70, 40, 160)";
        ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 3) * sf);
        ctx.lineTo((x + 3) * sf, (y + 22) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 22) * sf, (y + 3) * sf);
        ctx.lineTo((x + 22) * sf, (y + 8) * sf);
        ctx.lineTo((x + 16) * sf, (y + 8) * sf);
        ctx.lineTo((x + 10) * sf, (y + 3) * sf);
        ctx.fill();
        ctx.moveTo((x + 22) * sf, (y + 22) * sf);
        ctx.lineTo((x + 22) * sf, (y + 17) * sf);
        ctx.lineTo((x + 16) * sf, (y + 17) * sf);
        ctx.lineTo((x + 10) * sf, (y + 22) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(0, 0, 230)";
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 6) * sf);
        ctx.lineTo((x + 3) * sf, (y + 18) * sf);
        ctx.lineTo((x + 10) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo((x + 22) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.stroke();
      } else if (this.direction == "right") {
        ctx.fillStyle = "rgb(70, 40, 160)";
        ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.beginPath();
        ctx.moveTo((x + 22) * sf, (y + 3) * sf);
        ctx.lineTo((x + 22) * sf, (y + 22) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 3) * sf);
        ctx.lineTo((x + 3) * sf, (y + 8) * sf);
        ctx.lineTo((x + 9) * sf, (y + 8) * sf);
        ctx.lineTo((x + 15) * sf, (y + 3) * sf);
        ctx.fill();
        ctx.moveTo((x + 3) * sf, (y + 22) * sf);
        ctx.lineTo((x + 3) * sf, (y + 17) * sf);
        ctx.lineTo((x + 9) * sf, (y + 17) * sf);
        ctx.lineTo((x + 15) * sf, (y + 22) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(0, 0, 230)";
        ctx.beginPath();
        ctx.moveTo((x + 22) * sf, (y + 6) * sf);
        ctx.lineTo((x + 22) * sf, (y + 18) * sf);
        ctx.lineTo((x + 15) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo((x + 3) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
        ctx.stroke();
      }
    };
  } else if (this.type == "pipe") {
  	//defining
  	this.energy = 0
    this.inventory = []
    this.inventorySize = 1
    this.hasEot = true
    this.hasAction = false
    this.health = 1
    this.config = [0, 0, 0, 0];
    this.priorityInput = 0;
    this.sblocks = [];
    this.eblock = 0;
    this.eotDrawWaitTime = 0; //for the animation thingy :3




    this.hasSpecialRot = true;
    this.specialRot = function() {
      this.flashValues();
    };
    
    //resets position based values for if they are moved or rotated
    this.flashValues = function() {
		this.sblocks = [];
		this.eblock = 0;
		this.priorityInput == 0;
    	if (this.variant == 1) {
    	if (this.direction == "up") {
  			this.config = [0, 1, 0, 2]
    	} else if (this.direction == "down") {
    		this.config = [0, 2, 0, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 0, 2, 0]
    	} else if (this.direction == "right") {
    		this.config = [2, 0, 1, 0]
    	}
  	} else if (this.variant == 2) {
    	if (this.direction == "up") {
  			this.config = [0, 1, 2, 0]
    	} else if (this.direction == "down") {
    		this.config = [2, 0, 0, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 2, 0, 0]
    	} else if (this.direction == "right") {
    		this.config = [0, 0, 1, 2]
    	}
    } else if (this.variant == 3) {
    	if (this.direction == "up") {
  			this.config = [2, 1, 0, 0]
    	} else if (this.direction == "down") {
    		this.config = [0, 0, 2, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 0, 0, 2]
    	} else if (this.direction == "right") {
    		this.config = [0, 2, 1, 0]
    	}
    } else if (this.variant == 4) {
    	if (this.direction == "up") {
  			this.config = [1, 0, 1, 2]
    	} else if (this.direction == "down") {
    		this.config = [1, 2, 1, 0]
    	} else if (this.direction == "left") {
    		this.config = [0, 1, 2, 1]
    	} else if (this.direction == "right") {
    		this.config = [2, 1, 0, 1]
    	}
    } else if (this.variant == 5) {
    	if (this.direction == "up") {
  			this.config = [0, 1, 1, 2]
    	} else if (this.direction == "down") {
    		this.config = [1, 2, 0, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 1, 2, 0]
    	} else if (this.direction == "right") {
    		this.config = [2, 0, 1, 1]
    	}
    } else if (this.variant == 6) {
    	if (this.direction == "up") {
  			this.config = [1, 1, 0, 2]
    	} else if (this.direction == "down") {
    		this.config = [0, 2, 1, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 0, 2, 1]
    	} else if (this.direction == "right") {
    		this.config = [2, 1, 1, 0]
    	}
    } else if (this.variant == 7) {
    	if (this.direction == "up") {
  			this.config = [1, 1, 1, 2]
    	} else if (this.direction == "down") {
    		this.config = [1, 2, 1, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 1, 2, 1]
    	} else if (this.direction == "right") {
    		this.config = [2, 1, 1, 1]
    	}
    } else if (this.variant == 8) {
    	if (this.direction == "up") {
  			this.config = [0, 1, 0, 0]
    	} else if (this.direction == "down") {
    		this.config = [0, 0, 0, 1]
    	} else if (this.direction == "left") {
    		this.config = [1, 0, 0, 0]
    	} else if (this.direction == "right") {
    		this.config = [0, 0, 1, 0]
    	}
    }
    	for(var exd = 0; exd < 4; exd ++) {
      	if (this.config[exd] == 1) {
        	if (exd == 0) {
          	this.sblocks.push("right")
          } else if (exd == 1) {
          	this.sblocks.push("down")
          } else if (exd == 2) {
          	this.sblocks.push("left")
          } else {
          	this.sblocks.push("up")
          }
        }
      	if (this.config[exd] == 2) {
        	if (exd == 0) {
          	this.eblock = "right"
          } else if (exd == 1) {
          	this.eblock = "down"
          } else if (exd == 2) {
          	this.eblock = "left"
          } else {
          	this.eblock = "up"
          }
        }
      }
    }
    //do that real quick
    this.flashValues();
    //this is called at the end of your turn
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      var prisblock = 0; //priority input
      var eblock = 0; //end block index
      var sblocks = []; //back ups for priority input
      var finalsblock = 0; //final selection for input
      var status = 0;
      for(var jkl = 0; jkl < this.sblocks.length; jkl++) {
        var index = 0;
        if (this.sblocks[jkl] == "right") {
          index = accessPoint(this.x + 1, this.y, this.level);
        } else if (this.sblocks[jkl] == "down") {
          index = accessPoint(this.x, this.y + 1, this.level);
        } else if (this.sblocks[jkl] == "left") {
          index = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.sblocks[jkl] == "up") {
          index = accessPoint(this.x, this.y - 1, this.level);
        }
        if (this.priorityInput == jkl) {
          prisblock = index;
        } else {
          sblocks.push(index);
        }
      }
      if (this.eblock == "right") {
        eblock = accessPoint(this.x + 1, this.y, this.level);
      } else if (this.eblock == "down") {
        eblock = accessPoint(this.x, this.y + 1, this.level);
      } else if (this.eblock == "left") {
        eblock = accessPoint(this.x - 1, this.y, this.level);
      } else if (this.eblock == "up") {
        eblock = accessPoint(this.x, this.y - 1, this.level);
      }




      if (this.inventory.length > 0) {
        if (eblock) {
          if (eblock.inventory) {
            if (eblock.inventory.length < eblock.inventorySize) {
              status = "pipe to end";
              finalsblock = prisblock;
            }
          }
        }
      } else {
        //priority segment
        var complexInput = false;
        status = "cancel";
        if (prisblock) {
          if (prisblock.hasCompositeInventory) {
            if (prisblock.returnInventory().length > 0) {
              console.log("complex input")
              complexInput = true;
              status = "start to pipe";
              finalsblock = prisblock;
            }
          } else if (prisblock.inventory) {
            if (prisblock.inventory.length > 0) {
              status = "start to pipe";
              finalsblock = prisblock;
            }
          }
        }
        if (status == "start to pipe") {
          if (this.inventory.length > 0) {
            status = "cancel";
            finalsblock = 1; //not necessary but might help with debugging
          }
        }
        //eveerything else (ughhhhhh 3:<)
        if (status == "cancel" && sblocks.length) {
          for (var jkl = 0; jkl < sblocks.length; jkl ++) {
            var s = sblocks[jkl];
            
            if (s) {
              if (s.hasCompositeInventory) {
                if (s.returnInventory().length > 0) {
                  complexInput = true;
                  status = "start to pipe";
                  finalsblock = s;
                  break;
                }
              } else if (s.inventory) {
                if (s.inventory.length > 0) {
                  status = "start to pipe";
                  finalsblock = s;
                  break;
                }
              }
            }
            
          }
        }
        //checking eblock stuff :3
        if (status == "start to pipe") {
          if (eblock) {
            if (eblock.inventory) {
              if (eblock.inventory.length < eblock.inventorySize) {
                status = "start to end";
              }
            }
          }
        }
      }
      //actually doing shit now
      /*
      console.log("This: " + debugPrint(this));
      console.log("finalSblock: " + debugPrint(finalsblock));
      console.log("eblock: " + debugPrint(eblock));
      console.log("Status: " + status);
      */
      //Mark: Finish This!!!!!!!!!!!!!!!!!!!!!!!
      
      if (status == "start to pipe") {
        if (complexInput) {
          var item = finalsblock.compositeSiphon();
        } else {
          var item = finalsblock.inventory.pop();
        }
        this.inventory.push(item);
      } else if (status == "start to end") {
        if (complexInput) {
          var item = finalsblock.compositeSiphon();
        } else {
          var item = finalsblock.inventory.pop();
        }
        if (eblock.hasCompositeInventory) {
          if (!eblock.compositeInventoryPush(item)) {
            this.inventory.push(item);
          }
        } else {
          eblock.inventory.push(item);
        }
      } else if (status == "pipe to end") {
        var item = this.inventory.pop()
        if (eblock.hasCompositeInventory) {
          if (!eblock.compositeInventoryPush(item)) {
            this.inventory.push(item);
          }
        } else {
          eblock.inventory.push(item);
        }
      }
    }
    //this is a special function that is used for pipe chains as an alternative to the more expensive other method.
    this.eotDraw = function(x, y) {
      this.eotDrawWaitTime ++;
      var drawArrow = function(ox, oy, angle) {
  	    ctx.fillStyle = "rgba(220, 200, 40, 0.8)"
  	    ctx.beginPath();
        ctx.moveTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
   	    ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 3) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 3) * 8)) * sf)
        ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 1.5) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 1.5) * 8)) * sf);
        ctx.fill()
		ctx.strokeStyle = "rgba(0, 0, 0, 0.8)";
		ctx.lineWidth = 1.25 * sf;
  	    ctx.beginPath();
        ctx.moveTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
   	    ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 3) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 3) * 8)) * sf)
        ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 1.5) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 1.5) * 8)) * sf);
        ctx.lineTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
		ctx.stroke()
      };
      if (this.config[0] == 1) {
      	drawArrow(25 - Math.sin(this.eotDrawWaitTime / 60) * 15, 0, Math.PI);
      } else if (this.config[0] == 2) {
        drawArrow(25 - Math.sin(this.eotDrawWaitTime / 60) * 15, 0, 0);
      }
      if (this.config[1] == 1) {
      	drawArrow(0, 25 - Math.sin(this.eotDrawWaitTime / 60) * 15, -Math.PI / 2);
      } else if (this.config[1] == 2) {
        drawArrow(0, 25 - Math.sin(this.eotDrawWaitTime / 60) * 15, Math.PI / 2);
      }
      if (this.config[2] == 1) {
      	drawArrow(-25 + Math.sin(this.eotDrawWaitTime / 60) * 15, 0, 0);
      } else if (this.config[2] == 2) {
        drawArrow(-25 + Math.sin(this.eotDrawWaitTime / 60) * 15, 0, Math.PI);
      }
      if (this.config[3] == 1) {
      	drawArrow(0, -25 + Math.sin(this.eotDrawWaitTime / 60) * 15, Math.PI / 2);
      } else if (this.config[3] == 2) {
        drawArrow(0, -25 + Math.sin(this.eotDrawWaitTime / 60) * 15, -Math.PI / 2);
      }
    }
    //render
    this.draw = function(x, y) {
    	ctx.fillStyle = "rgb(0, 0, 0)";
    	ctx.fillRect((x + 7) * sf, (y + 7) * sf, 11 * sf, 11 * sf);
    	if (this.config[0]) {
      	ctx.fillRect((x + 18) * sf, (y + 7) * sf, 7 * sf, 11 * sf);
      }
      if (this.config[1]) {
      	ctx.fillRect((x + 7) * sf, (y + 18) * sf, 11 * sf, 7 * sf);
      }
      if (this.config[2]) {
      	ctx.fillRect(x * sf, (y + 7) * sf, 7 * sf, 11 * sf);
      }
      if (this.config[3]) {
      	ctx.fillRect((x + 7) * sf, y * sf, 11 * sf, 7 * sf);
      }
    }
  } else if (this.type == "chest") {
    this.inventory = []
    this.inventorySize = 4
    this.hasEot = false
    this.hasAction = false
    this.health = 3
    this.draw = function(x, y) {
    	ctx.fillStyle = "rgb(20, 40, 170)"
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
      ctx.strokeStyle = "rgb(220, 220, 220)";
      ctx.lineWidth = 2;
      ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo((x + 10) * sf, (y + 11) * sf);
      ctx.lineTo((x + 16) * sf, (y + 11) * sf);
      ctx.stroke();
    }
  } else if (this.type == "generator") {
  	this.inventory = [];
    this.inventorySize = 1;




    this.canAutoOut = true;
    this.isAutoOut = false;
    this.autoOutConfig = "right";




    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
    	if (this.inventory.length < this.inventorySize) {
      	this.inventory.push("energy")
      }
      if (this.isAutoOut && this.inventory.length > 0) {
        var t;
        if (this.autoOutConfig == "up") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.autoOutConfig == "left") {
          t = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.autoOutConfig == "down") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else {
          t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.hasCompositeInventory) {
			  console.log(t.type);
            var l = this.inventory.pop();
			var g = t.pushItem(l);
			  console.log(g);
			if (!g) {
				this.inventory.push(l);
			}
          } else if (t.inventory) {
            if (t.inventory.length < t.inventorySize) {
              var l = this.inventory.pop();
              t.inventory.push(l);
            }
          }
        }
      }
    }
    this.eotDrawWaitTime = 0; //for the animation thingy :3
    this.eotDraw = function(x, y) {
      this.eotDrawWaitTime ++;
      ctx.fillStyle = "rgb(255, 255, 0)";
      ctx.fillRect((x + 6 - Math.sin(this.eotDrawWaitTime / 30) * 3) * sf, (y + 6 - Math.sin(this.eotDrawWaitTime / 30) * 3) * sf, (13 + Math.sin(this.eotDrawWaitTime / 30) * 3) * sf, (13 + Math.sin(this.eotDrawWaitTime / 30) * 3) * sf)
    }
    this.hasAction = false;
    this.health = 2;
    this.draw = function(x, y) {
    	ctx.fillStyle = "rgb(230, 170, 50)"
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
      ctx.strokeStyle = "rgb(70, 70, 70)"
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 9.33) * sf, (y + 3) * sf);
      ctx.lineTo((x + 9.33) * sf, (y + 22) * sf);
      ctx.moveTo((x + 15.66) * sf, (y + 3) * sf);
      ctx.lineTo((x + 15.66) * sf, (y + 22) * sf);
      ctx.stroke();
    }
  } else if (this.type == "p1 base") {
    this.inventory = [];
    this.inventorySize = 5;
    this.isComposite = true;
    this.composite = [];
    this.isPrimaryPart = true;
    this.health = 5;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.isBase = true;
	this.hasSell = true;
	this.isMovable = false;
	  
	this.damageModifiers.push({type: "shell", set: true, amount: 2});
	  
	


    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    };
    //Mark: hehe done :3
    this.returnInventory = function() {
      return(this.inventory);
    };
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
	  	return(this.inventory.pop());
	  }
      return(false);
    };
    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };
    this.compositeInventoryPush = function(input) {
      if (this.inventory.length < this.inventorySize) {
	  	this.inventory.push(input);
		return(true);
	  }
      return(false);
    };
    this.draw = function(x, y) {
		if (this.hasSell && p1.isCombatBase) {
			this.hasSell = false;
		}
      ctx.fillStyle = "rgb(200, 30, 50)";
      ctx.fillRect(x * sf, (y + 3) * sf, 22 * sf, 19 * sf);
      ctx.fillStyle = "rgb(200, 240, 140)";
      ctx.fillRect((x + 3) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.strokeStyle = "rgb(100, 10, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 3) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 2) * sf);
      ctx.lineTo((x + 23) * sf, (y + 2) * sf);
      ctx.lineTo((x + 23) * sf, (y + 23) * sf);
      ctx.lineTo(x * sf, (y + 23) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 7) * sf, (y + 11) * sf);
      ctx.lineTo((x + 15) * sf, (y + 11) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 7) * sf, (y + 16) * sf);
      ctx.lineTo((x + 15) * sf, (y + 16) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 11) * sf, (y + 10) * sf);
      ctx.lineTo((x + 11) * sf, (y + 16) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 10) * sf, (y + 8.5) * sf);
      ctx.lineTo((x + 12) * sf, (y + 8.5) * sf);
      ctx.stroke();
      if (this.composite.length == 0) {
        var index = accessPoint(this.x - 1, this.y, this.level);
        if (index) {
          if (index.type == "p1 base storage") {
            this.composite.push(index);
          }
        }
      }
      if (turn >= 7) {
		  if (this.composite.length == 0) {
        var index = accessPoint(this.x - 3, this.y, this.level);
        if (index) {
          if (index.type == "p1 base storage") {
            this.composite.push(index);
          }
        }
      }
        if (this.composite.length < 5 && platforms.length > 0) {
          for(var gong = 0; gong < platforms[0].grid.length; gong ++) {
            for(var bong = 0; bong < platforms[0].grid[gong].length; bong ++) {
              if (platforms[0].grid[gong][bong]) {
                if (platforms[0].grid[gong][bong].type == "p1 base expansion") {
                  this.composite.push(platforms[0].grid[gong][bong]);
                }
              }
            }
          }
        }
      }
    }
  } else if (this.type == "p1 base storage") {
    this.inventory = [];
    this.inventorySize = 5;
    this.isComposite = true;
    this.composite = [];
    this.isPrimaryPart = false;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.isBase = true;
	  this.isMovable = false;
	
	this.damageModifiers.push({type: "shell", set: true, amount: 2});
	
	this.isPointer = true;
	this.pointer = 0;
	  
    this.compositeTakeDamage = function(dmg) {
      this.pointer.health -= dmg;
	  if (this.pointer.health <= 0) {
	  	this.pointer.die();
	  }
    };

    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.compositeInventoryPush = function(input) {
      if (this.pointer) {
	  	return(this.pointer.compositeInventoryPush(input));
	  }
	  return false;
    };
	
    this.returnInventory = function() {
      if (this.pointer) {
	  	return(this.pointer.inventory);
	  }
	  return false;
    };
	
    this.compositeSiphon = function() {
     	if (this.pointer) {
			return(this.pointer.compositeSiphon());
		}
		return false;
    };
	
    this.draw = function(x, y) {
      if (this.composite.length == 0) {
        var index = accessPoint(this.x + 1, this.y, this.level);
        if (index) {
          if (index.type == "p1 base") {
            this.composite.push(index);
			this.pointer = index;
          }
        }
      }
      if (turn >= 7) {
		  
        if (this.composite.length < 5 && platforms.length > 0) {
			var index = accessPoint(this.x + 3, this.y, this.level);
        if (index) {
          if (index.type == "p1 base") {
            this.composite.push(index);
			this.pointer = index;
          }
        }
          for(var gong = 0; gong < platforms[0].grid.length; gong ++) {
            for(var bong = 0; bong < platforms[0].grid[gong].length; bong ++) {
              if (platforms[0].grid[gong][bong]) {
                if (platforms[0].grid[gong][bong].type == "p1 base expansion") {
                  this.composite.push(platforms[0].grid[gong][bong]);
                }
              }
            }
          }
        }
      }
      ctx.fillStyle = "rgb(200, 30, 50)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 22 * sf, 19 * sf);
      ctx.fillStyle = "rgb(50, 180, 225)";
      ctx.fillRect((x + 6) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.strokeStyle = "rgb(100, 10, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 6) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.beginPath();
      ctx.moveTo((x + 25) * sf, (y + 2) * sf);
      ctx.lineTo((x + 3) * sf, (y + 2) * sf);
      ctx.lineTo((x + 3) * sf, (y + 23) * sf);
      ctx.lineTo((x + 25) * sf, (y + 23) * sf);
      ctx.stroke();
    }
  } else if (this.type == "p2 base") {
    this.inventory = [];
    this.inventorySize = 5;
    this.isComposite = true;
    this.composite = [];
    this.isPrimaryPart = true;
    this.health = 5;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.isBase = true;
	this.hasSell = true;
	  this.isMovable = false;
	  
	this.damageModifiers.push({type: "shell", set: true, amount: 2});

    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    };
	
    this.returnInventory = function() {
      return(this.inventory);
    };
	
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
	  	return(this.inventory.pop());
	  }
      return(false);
    };
	
    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };
	
    this.compositeInventoryPush = function(input) {
      if (this.inventory.length < this.inventorySize) {
	  	this.inventory.push(input);
		return(true);
	  }
      return(false);
    };
	
    this.draw = function(x, y) {
		if (this.hasSell && p2.isCombatBase) {
			this.hasSell = false;
		}
      ctx.fillStyle = "rgb(60, 130, 190)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 22 * sf, 19 * sf);
      ctx.fillStyle = "rgb(200, 240, 140)";
      ctx.fillRect((x + 6) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.strokeStyle = "rgb(30, 65, 95)";
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 6) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.beginPath();
      ctx.moveTo((x + 25) * sf, (y + 2) * sf);
      ctx.lineTo((x + 3) * sf, (y + 2) * sf);
      ctx.lineTo((x + 3) * sf, (y + 23) * sf);
      ctx.lineTo((x + 25) * sf, (y + 23) * sf)
      ctx.stroke();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 10) * sf, (y + 11) * sf);
      ctx.lineTo((x + 18) * sf, (y + 11) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 10) * sf, (y + 16) * sf);
      ctx.lineTo((x + 18) * sf, (y + 16) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 14) * sf, (y + 10) * sf);
      ctx.lineTo((x + 14) * sf, (y + 16) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 13) * sf, (y + 8.5) * sf);
      ctx.lineTo((x + 15) * sf, (y + 8.5) * sf);
      ctx.stroke();
      if (this.composite.length == 0) {
        var index = accessPoint(this.x + 1, this.y, this.level);
        if (index) {
          if (index.type == "p2 base storage") {
            this.composite.push(index);
          }
        }
      }
      if (turn >= 7) {
		  if (this.composite.length == 0) {
        var index = accessPoint(this.x + 3, this.y, this.level);
        if (index) {
          if (index.type == "p2 base storage") {
            this.composite.push(index);
          }
        }
      }
        if (this.composite.length < 5 && platforms.length > 0) {
          for(var gong = 0; gong < platforms[0].grid.length; gong ++) {
            for(var bong = 0; bong < platforms[0].grid[gong].length; bong ++) {
              if (platforms[0].grid[gong][bong]) {
                if (platforms[0].grid[gong][bong].type == "p2 base expansion") {
                  this.composite.push(platforms[0].grid[gong][bong]);
                }
              }
            }
          }
        }
      }
    };
	
  } else if (this.type == "p2 base storage") {
    this.inventory = [];
    this.inventorySize = 5;
    this.isComposite = true;
    this.composite = [];
    this.isPrimaryPart = false;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.hasSell = true;
    this.isBase = true;
	  this.isMovable = false;
	  
	  this.damageModifiers.push({type: "shell", set: true, amount: 2});

    this.isPointer = true;
	this.pointer = 0;
	  

    this.compositeTakeDamage = function(dmg) {
      this.pointer.health -= dmg;
	  if (this.pointer.health <= 0) {
	  	this.pointer.die();
	  }
    };

    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.compositeInventoryPush = function(input) {
      if (this.pointer) {
	  	return(this.pointer.compositeInventoryPush(input));
	  }
	  return false;
    };
	
    this.returnInventory = function() {
      if (this.pointer) {
	  	return(this.pointer.inventory);
	  }
	  return false;
    };
	
    this.compositeSiphon = function() {
     	if (this.pointer) {
			return(this.pointer.compositeSiphon());
		}
		return false;
    };
	
    this.draw = function(x, y) {
      if (this.composite.length == 0) {
        var index = accessPoint(this.x - 1, this.y, this.level);
        if (index) {
          if (index.type == "p2 base") {
            this.composite.push(index);
			this.pointer = index;
          }
        }
      }
      if (turn >= 7) {
		  if (this.composite.length == 0) {
        var index = accessPoint(this.x - 3, this.y, this.level);
        if (index) {
          if (index.type == "p2 base") {
            this.composite.push(index);
			this.pointer = index;
          }
        }
      }
        if (this.composite.length < 5 && platforms.length > 0) {
          for(var gong = 0; gong < platforms[0].grid.length; gong ++) {
            for(var bong = 0; bong < platforms[0].grid[gong].length; bong ++) {
              if (platforms[0].grid[gong][bong]) {
                if (platforms[0].grid[gong][bong].type == "p2 base expansion") {
                  this.composite.push(platforms[0].grid[gong][bong]);
                }
              }
            }
          }
        }
      }
      ctx.fillStyle = "rgb(60, 130, 190)";
      ctx.fillRect(x * sf, (y + 3) * sf, 22 * sf, 19 * sf);
      ctx.fillStyle = "rgb(50, 180, 225)";
      ctx.fillRect((x + 3) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.strokeStyle = "rgb(30, 65, 95)";
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 3) * sf, (y + 6) * sf, 16 * sf, 13 * sf);
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 2) * sf);
      ctx.lineTo((x + 23) * sf, (y + 2) * sf);
      ctx.lineTo((x + 23) * sf, (y + 23) * sf);
      ctx.lineTo(x * sf, (y + 23) * sf);
      ctx.stroke();
    }
  } else if (this.type == "tree") {
    this.health = 3;
    this.resources = ["wood", "wood", "wood", "wood"];




    this.draw = function(x, y) {
      if (this.resources.length == 0) {
        this.die();
      }
      ctx.fillStyle = "rgb(100, 60, 0)";
      ctx.fillRect((x + 9) * sf, (y + 9) * sf, 7 * sf, 14 * sf);
      ctx.fillStyle = "rgb(30, 110, 10)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 8) * sf, 7 * sf, 0, Math.PI * 2, false);
      ctx.fill();
    };
  } else if (this.type == "rock") {
    this.health = 3;
    this.resources = ["stone", "stone", "stone", "stone"];




    this.draw = function(x, y) {
      if (this.resources.length == 0) {
        this.die();
      }
      ctx.fillStyle = "rgb(160, 160, 160)";
      ctx.fillRect((x + 8) * sf, (y + 13) * sf, 10 * sf, 5 * sf);
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 13) * sf, 5 * sf, 0, Math.PI, true);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 8) * sf, (y + 18) * sf);
      ctx.arc((x + 8) * sf, (y + 18) * sf, 5 * sf, -Math.PI / 2, -Math.PI, true);
      ctx.fill();
    };
  } else if (this.type == "gold") {
    this.health = 3;
    this.resources = ["gold", "gold", "gold"];




    this.draw = function(x, y) {
      if (this.resources.length == 0) {
        this.die();
      }
      ctx.fillStyle = "rgb(200, 160, 30)";
      ctx.beginPath();
      ctx.moveTo((x - 10 + 12.5) * sf, (y + 5 + 12.5) * sf);
      ctx.lineTo((x + 10 + 12.5) * sf, (y + 5 + 12.5) * sf);
      ctx.lineTo((x + 10 + 12.5) * sf, (y - 3 + 12.5) * sf);
      ctx.lineTo((x + 8 + 12.5) * sf, (y - 5 + 12.5) * sf);
      ctx.lineTo((x + 6 + 12.5) * sf, (y - 5 + 12.5) * sf);
      ctx.lineTo((x + 4 + 12.5) * sf, (y - 3 + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y - 3 + 12.5) * sf);
      ctx.lineTo((x - 3 + 12.5) * sf, (y + 12.5) * sf);
      ctx.lineTo((x - 6 + 12.5) * sf, (y + 2 + 12.5) * sf);
      ctx.fill();
    };
  } else if (this.type == "harvester") {
    this.health = 3;
    this.inventory = [];
    this.inventorySize = 3;
    this.energy = 0;
    this.hasEot = true;
    this.hasAction = false;




    this.canAutoOut = true;
    this.isAutoOut = false;
    this.autoOutConfig = "right";




    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      //convert inv. energy -> local energy
        for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
        }




      //find eblock




      this.eblock;
      var t;
      if (this.direction == "up") {
        t = accessPoint(this.x, this.y - 1, this.level);
      } else if (this.direction == "right") {
        t = accessPoint(this.x + 1, this.y, this.level);
      } else if (this.direction == "down") {
        t = accessPoint(this.x, this.y + 1, this.level);
      } else {
        t = accessPoint(this.x - 1, this.y, this.level);
      }
      if (t) {
        if (t.player != undefined) {
          if (t.player == "resource") {
            this.eblock = t;
          }
        }
      }




      //get resources




      if (this.inventory.length < this.inventorySize && this.energy > 0) {
        console.log(this.eblock)
        if (this.eblock) {
          if (this.eblock.resources != undefined) {
            if (this.eblock.resources.length > 0) {
              this.energy --;
              var i = this.eblock.resources.pop();
              this.inventory.push(i);
            }
          }
        }
      }




      //autoout




      if (this.isAutoOut && this.inventory.length > 0) {
        var t;
        if (this.autoOutConfig == "up") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.autoOutConfig == "left") {
          t = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.autoOutConfig == "down") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else {
          t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.hasCompositeInventory) {
            var l = this.inventory.pop();
            if (!t.compositeInventoryPush(l)) {
              this.inventory.push(l);
            }
          } else if (t.inventory) {
            if (t.inventory.length < t.inventorySize) {
              var l = this.inventory.pop();
              t.inventory.push(l);
            }
          }
        }
      }
    };




    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(170, 40, 0)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
      ctx.fillStyle = "rgb(0, 0, 0)";
      if (this.direction == "up") {
        ctx.fillRect((x + 6) * sf, (y + 3) * sf, 13 * sf, 4 * sf);
      } else if (this.direction == "left") {
        ctx.fillRect((x + 3) * sf, (y + 6) * sf, 4 * sf, 13 * sf);
      } else if (this.direction == "down") {
        ctx.fillRect((x + 6) * sf, (y + 19) * sf, 13 * sf, 4 * sf);
      } else if (this.direction == "right") {
        ctx.fillRect((x + 19) * sf, (y + 6) * sf, 4 * sf, 13 * sf);
      }
      ctx.fillStyle = "rgb(200, 200, 200)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.sin(0) * 10) * sf, (y + 12.5 + Math.sin(0) * 10) * sf);
      for(var i = 0; i < 16; i++) {
        ctx.lineTo((x + 12.5 + Math.cos(i * Math.PI / 4 - Math.PI / 8) * 4) * sf, (y + 12.5 + Math.sin(i * Math.PI / 4 - Math.PI / 8) * 4) * sf);
        ctx.lineTo((x + 12.5 + Math.cos(i * Math.PI / 4) * 10) * sf, (y + 12.5 + Math.sin(i * Math.PI / 4) * 10) * sf);
      }
      ctx.fill();
      ctx.fillStyle = "rgb(80, 80, 80)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
    }




    this.eotDraw = function(x, y) {
      var angle = rand(Math.PI * 2);
      particles.push(new particle(x + 12.5, y + 12.5, 2 + ran(2), 30, {velocity: {mx: Math.cos(angle) * 1.5, my: Math.sin(angle) * 1.5}, shape: "circle", color: "rgb(100, 100, 100)"}))
    }
  } else if (this.type == "appraiser") {
    this.health = 2;
    this.inventory = [];
    this.inventorySize = 1;
    this.hasEot = true;
    this.hasDoneEot = false;
	  
	this.limbo = 0;
	  
    this.eot = function() {
      this.hasDoneEot = true;
      if (this.inventory.length != 0) {
        var item = this.inventory[0];
        if (item == "gold") {
          if (this.player == 1) {
            p1.scrap += 17;
          } else {
            p2.scrap += 17;
          }
        } else if (item == "alloy") {
          if (this.player == 1) {
            p1.scrap += 25;
          } else {
            p2.scrap += 25;
          }
        } else if (item == "wood") {
          if (this.player == 1) {
            p1.scrap += 10;
          } else {
            p2.scrap += 10;
          }
        } else if (item == "stone") {
          if (this.player == 1) {
            p1.scrap += 12;
          } else {
            p2.scrap += 12;
          }
        } else if (item == "sand") {
          if (this.player == 1) {
            p1.scrap += 8;
          } else {
            p2.scrap += 8;
          }
        } else if (item == "glass") {
          if (this.player == 1) {
            p1.scrap += 20;
          } else {
            p2.scrap += 20;
          }
        } else if (item == "charcoal") {
          if (this.player == 1) {
            p1.scrap += 14;
          } else {
            p2.scrap += 14;
          }
        }
		if (item) {
			this.limbo = item;
			this.inventory = [];
		}
      };
    };
	
	this.hasSot = true;
	this.sot = function() {
		if (this.limbo) {
			this.inventory.push(this.limbo);
			this.limbo = 0;
		}
	};
	
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.fillRect((x + 3) * sf, (y + 16) * sf, 19 * sf, 9 * sf);
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 12 * sf);
      if (this.inventory.length > 0) {
        if (this.inventory[0] == "alloy") {
          ctx.fillStyle = "rgb(200, 200, 200)";
          ctx.beginPath();
          ctx.moveTo((x + 8) * sf, (y + 14) * sf);
          ctx.lineTo((x + 18) * sf, (y + 15) * sf);
          ctx.lineTo((x + 20) * sf, (y + 9) * sf);
          ctx.lineTo((x + 17) * sf, (y + 4) * sf);
          ctx.lineTo((x + 14) * sf, (y + 7) * sf);
          ctx.fill();
        } else if (this.inventory[0] == "gold") {
          ctx.fillStyle = "rgb(200, 140, 0)";
          ctx.beginPath();
          ctx.moveTo((x + 8) * sf, (y + 14) * sf);
          ctx.lineTo((x + 18) * sf, (y + 15) * sf);
          ctx.lineTo((x + 20) * sf, (y + 9) * sf);
          ctx.lineTo((x + 17) * sf, (y + 4) * sf);
          ctx.lineTo((x + 14) * sf, (y + 7) * sf);
          ctx.fill();
        } else if (this.inventory[0] == "wood") {
          ctx.fillStyle = "rgb(0, 120, 0)";
          ctx.beginPath();
          ctx.moveTo((x + 8) * sf, (y + 14) * sf);
          ctx.lineTo((x + 18) * sf, (y + 15) * sf);
          ctx.lineTo((x + 20) * sf, (y + 9) * sf);
          ctx.lineTo((x + 17) * sf, (y + 4) * sf);
          ctx.lineTo((x + 14) * sf, (y + 7) * sf);
          ctx.fill();
        } else if (this.inventory[0] == "stone") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.beginPath();
          ctx.moveTo((x + 8) * sf, (y + 14) * sf);
          ctx.lineTo((x + 18) * sf, (y + 15) * sf);
          ctx.lineTo((x + 20) * sf, (y + 9) * sf);
          ctx.lineTo((x + 17) * sf, (y + 4) * sf);
          ctx.lineTo((x + 14) * sf, (y + 7) * sf);
          ctx.fill();
        }
      }
      ctx.fillStyle = "rgba(120, 200, 230, 0.4)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 12 * sf);
    };
    this.eotTime = 0;
    this.eotDraw = function(x, y) {
      this.eotTime ++;
      var dist = Math.sin(this.eotTime * Math.PI / 12) + 3;
      var angle = this.eotTime * Math.PI / 24;
      for(var exd = 0; exd < 12; exd ++) {
        ctx.fillStyle = "rgb(230, 230, 230)";
        ctx.beginPath();
        ctx.arc((x + 12.5 + Math.cos(angle + exd * (Math.PI / 6)) * (dist * 3)) * sf, (y + 12.5 + Math.sin(angle + exd * (Math.PI / 6)) * (dist * 3)) * sf, (dist / 3 + 0.5) * sf, 0, Math.PI * 2, false);
        ctx.fill();
      }
    }
  } else if (this.type == "chipper") {
    this.health = 2;




    this.inventory = [];
    this.inventorySize = 2;




    this.hasEot = true;




    this.energy = 0;
    this.hasAction = true;




    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
      }
    };




    this.eotDraw = function(x, y) {
      particles.push(new particle(x + ran(25), y + ran(25), 5 + rand(2), 2, {shape: "circle", color:"rgb(255, 255, 0)"}));
    };




    this.draw = function(x, y) {
      if (this.direction == "up") {
        ctx.fillStyle = "rgb(150, 150, 150)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(255, 40, 30)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 8) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(60, 60, 60)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 9) * sf, (y - 1) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 16) * sf, (y - 1) * sf);
        ctx.stroke();
      } else if (this.direction == "down") {
        ctx.fillStyle = "rgb(150, 150, 150)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(255, 40, 30)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 8) * sf);
        ctx.lineTo((x + 17) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 8) * sf);
        ctx.lineTo((x + 8) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(60, 60, 60)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 16) * sf, (y + 26) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 9) * sf, (y + 26) * sf);
        ctx.stroke();
      } else if (this.direction == "left") {
        ctx.fillStyle = "rgb(150, 150, 150)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(255, 40, 30)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 8) * sf);
        ctx.lineTo((x + 17) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(60, 60, 60)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x - 1) * sf, (y + 9) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x - 1) * sf, (y + 16) * sf);
        ctx.stroke();
      } else if (this.direction == "right") {
        ctx.fillStyle = "rgb(150, 150, 150)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(255, 40, 30)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 8) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 8) * sf);
        ctx.lineTo((x + 8) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(60, 60, 60)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 26) * sf, (y + 9) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 26) * sf, (y + 16) * sf);
        ctx.stroke();
      }
    };




    this.lastEndRange = false;




    this.action = function() {
      var range = 5;
      if (this.energy > 0) {
        var hasFound = false;
        if (this.direction == "up") {
          for(var g = 1; g < range; g ++) {
            var t = accessPoint(this.x, this.y - g, this.level);
            console.log(g);
            if (t) {
              if (t.health) {
                t.takeDamage(1, "laser", this.player);
                this.lastEndRange = g;
                hasFound = true;
                break;
			  }
            }
          }
          if (!hasFound) {
            this.lastEndRange = range - 1;
          }
        } else if (this.direction == "down") {
          for(var g = 1; g < range; g ++) {
          var t = accessPoint(this.x, this.y + g, this.level);
            if (t) {
              if (t.health) {
                t.takeDamage(1, "laser", this.player);
                this.lastEndRange = g;
                hasFound = true;
                break;
              }
            }
          }
          if (!hasFound) {
            this.lastEndRange = range - 1;
          }
        } else if (this.direction == "left") {
          for(var g = 1; g < range; g ++) {
            var t = accessPoint(this.x - g, this.y, this.level);
            if (t) {
              if (t.health) {
                t.takeDamage(1, "laser", this.player);
                this.lastEndRange = g;
                hasFound = true;
                break;
              }
            }
          }
          if (!hasFound) {
            this.lastEndRange = range - 1;
          }
        } else if (this.direction == "right") {
          for(var g = 1; g < range; g ++) {
            var t = accessPoint(this.x + g, this.y, this.level);
            if (t) {
              if (t.health) {
                t.takeDamage(1, "laser", this.player);
                this.lastEndRange = g;
                hasFound = true;
                break;
              }
            }
          }
          if (!hasFound) {
            this.lastEndRange = range - 1;
          }
        }
        this.energy --;
      }
    };
    this.actionDraw = function(time, x, y) {
      if (time < 25) {
        if (this.direction == "up") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4) + ")";
          ctx.fillRect((x + 5) * sf, (y - (10 + (this.lastEndRange - 1) * 25)) * sf, 15, ((10 + (this.lastEndRange - 1) * 25)) * sf);
        } else if (this.direction == "down") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4) + ")";
          ctx.fillRect((x + 5) * sf, (y + 25) * sf, 15 * sf, (10 + (this.lastEndRange - 1) * 25) * sf);
        } else if (this.direction == "left") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4) + ")";
          ctx.fillRect((x - (10 + (this.lastEndRange - 1) * 25)) * sf, (y + 5) * sf, (10 + (this.lastEndRange - 1) * 25) * sf, 15 * sf);
        } else if (this.direction == "right") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4) + ")";
          ctx.fillRect((x + 25) * sf, (y + 5) * sf, (10 + (this.lastEndRange - 1) * 25) * sf, 15 * sf);
        }
      } else {
        if (this.direction == "up") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4 * (25 - (time - 25)) / 25) + ")";
          ctx.fillRect((x + 5) * sf, (y - (10 + (this.lastEndRange - 1) * 25)) * sf, 15 * sf, (10 + (this.lastEndRange - 1) * 25) * sf);
        } else if (this.direction == "down") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4 * (25 - (time - 25)) / 25) + ")";
          ctx.fillRect((x + 5) * sf, y + 25 * sf, 15 * sf, ((10 + (this.lastEndRange - 1) * 25) * sf));
        } else if (this.direction == "left") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4 * (25 - (time - 25)) / 25) + ")";
          ctx.fillRect((x - (10 + (this.lastEndRange - 1) * 25)) * sf, (y + 5) * sf, (10 + (this.lastEndRange - 1) * 25) * sf, 15 * sf);
        } else if (this.direction == "right") {
          ctx.fillStyle = "rgba(255, 40, 30, " + (0.4 * (25 - (time - 25)) / 25) + ")";
          ctx.fillRect((x + 25) * sf, (y + 5) * sf, (10 + (this.lastEndRange - 1) * 25) * sf, 15 * sf);
        }
      }
	  if (this.activationTime >= 50) {
			this.isActivating = false;
			this.activationTime = 0;
		}
    }
  } else if (this.type == "cannon") {
    this.health = 3;
    this.inventory = [];
    this.inventorySize = 3;
    this.hasAction = true;
    this.range = 5;
    this.mode = 1;
    this.modeList = ["stone", "gold"];




    this.action = function() {
      if (this.inventory.length > 0) {
        var f = false;
        var t = "stone"
        if (this.mode == 2) {
          t = "gold"
        }
        for(var arbory = 0; arbory < this.inventory.length; arbory ++) {
          if (this.inventory[arbory] == t && !f) {
            f = true;
            this.inventory.splice(arbory, 1);
          }
        }
        if (f) {
          var dmg = 2;
          if (this.mode == 2) {
            dmg = 3;
          }
          var t = false;
          var c = false;
          if (this.direction == "up") {
            for(var rang = 1; rang < this.range + 1; rang ++) {
              var a = accessPoint(this.x - rang, this.y - rang, this.level);
              if (a) {
                if (a.health != undefined) {
                  t = a;
                  break;
                } else if (a.hasCompositeHealth) {
                  t = a;
                  c = true;
                }
              }
            }
          } else if (this.direction == "right") {
            for(var rang = 1; rang < this.range + 1; rang ++) {
              var a = accessPoint(this.x + rang, this.y - rang, this.level);
              if (a) {
                if (a.health != undefined) {
                  t = a;
                  break;
                } else if (a.hasCompositeHealth) {
                  t = a;
                  c = true;
                }
              }
            }
          } else if (this.direction == "down") {
            for(var rang = 1; rang < this.range + 1; rang ++) {
              var a = accessPoint(this.x + rang, this.y + rang, this.level);
              if (a) {
                if (a.health != undefined) {
                  t = a;
                  break;
                } else if (a.hasCompositeHealth) {
                  t = a;
                  c = true;
                }
              }
            }
          } else {
            for(var rang = 1; rang < this.range + 1; rang ++) {
              var a = accessPoint(this.x - rang, this.y + rang, this.level);
              if (a) {
                if (a.health != undefined) {
                  t = a;
                  break;
                } else if (a.hasCompositeHealth) {
                  t = a;
                  c = true;
                }
              }
            }
          }
          if (t != false) {
            t.takeDamage(dmg, "cannonball", this.player);
          }
        }
      }
    };




    this.actionDraw = function(t, x, y) {
      if (t == 1) {
        var angle;
        if (this.direction == "up") {
          angle = Math.PI * -0.75;
        } else if (this.direction == "right") {
          angle = Math.PI * -0.25;
        } else if (this.direction == "down") {
          angle = Math.PI * 0.25;
        } else {
          angle = Math.PI * 0.75;
        }
        for(var partida = 0; partida < 15; partida ++) {
          var o = angle - Math.PI * 0.1 + rand(Math.PI * 0.2);
          var c;
          if (ran(3) == 0) {
            var p = ran(50);
            var s = 20 + ran(10);
            c = "rgba(" + p + ", " + p + ", " + p + ", 0.7)";
          } else {
            var s = 8 + ran(5);
            c = "rgb(255, " + ran(255) + ", 0)";
          }
          particles.push(new particle(x + 12.5 + Math.cos(o) * 14, y + 12.5 + Math.sin(o) * 14, s, 40, {color: c, shape: "circle", velocity: {mx: Math.cos(o) * (1 + rand(0.5)), my: Math.sin(o) * (1 + rand(0.5))}}));
        }
        for(var partida = 0; partida < 15; partida ++) {
          var o = angle - Math.PI * 0.1 + rand(Math.PI * 0.2);
          particles.push(new particle(x + 12.5 + Math.cos(o) * 14, y + 12.5 + Math.sin(o) * 14, 2 + rand(3), 40, {color: "rgb(255, " + ran(255) + ", 0)", shape: "circle", velocity: {mx: Math.cos(o) * rand(4), my: Math.sin(o) * rand(4)}}));
        }
      }
	  if (this.activationTime >= 2) {
			this.isActivating = false;
			this.activationTime = 0;
		}
    }
    
    this.draw = function(x, y) {
      ctx.strokeStyle = "rgb(60, 60, 60)";
      ctx.lineWidth = 9 * sf;
      var angle;
      if (this.direction == "up") {
        angle = Math.PI * -0.75;
      } else if (this.direction == "right") {
        angle = Math.PI * -0.25;
      } else if (this.direction == "down") {
        angle = Math.PI * 0.25;
      } else {
        angle = Math.PI * 0.75;
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(angle) * 14) * sf, (y + 12.5 + Math.sin(angle) * 14) * sf);
      ctx.stroke();
      
      ctx.fillStyle = "rgb(100, 100, 100)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 8 * sf, 0, Math.PI * 2, false);
      ctx.fill();




    }
  } else if (this.type == "jumper") {
    this.health = 1;
    this.inventory = [];
    this.inventorySize = 1;
    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      if (this.inventory.length > 0) {
        var t = 0;
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y - 2, this.level);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y + 2, this.level);
        } else if (this.direction == "left") {
          t = accessPoint(this.x - 2, this.y, this.level);
        } else {
          t = accessPoint(this.x + 2, this.y, this.level);
        }




        if (t) {
          if (t.inventory != undefined) {
            if (t.hasCompositeInventory) {
              if (this.inventory.length > 0) {
                var thingy = this.inventory.pop();
                var nitem = t.compositeInventoryPush(thingy);
                if (!nitem) {
                  this.inventory.push(thingy);
                }
              }
            } else if (t.inventory.length < t.inventorySize) {
              t.inventory.push(this.inventory.pop());
            }
          }
        }
      }
    }
    this.eotDrawWaitTime = 0;
    this.eotDraw = function(x, y) {
      this.eotDrawWaitTime ++;
      var angle = 0;
      if (this.direction == "up") {
        angle = Math.PI * -0.5;
      } else if (this.direction == "down") {
        angle = Math.PI * 0.5;
      } else if (this.direction == "left") {
        angle = Math.PI;
      } else {
        angle = 0;
      }




      ctx.strokeStyle = "rgba(220, 125, 0, 0.75)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + (Math.cos(angle + Math.PI / 2) * 8) + Math.cos(angle) * 12) * sf, (y + 12.5 + (Math.sin(angle + Math.PI / 2) * 8) + Math.sin(angle) * 12) * sf);
      ctx.lineTo((x + 12.5 + (Math.cos(angle + Math.PI / 2) * 8) + Math.cos(angle) * 38) * sf, (y + 12.5 + (Math.sin(angle + Math.PI / 2) * 8) + Math.sin(angle) * 38) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + (Math.cos(angle - Math.PI / 2) * 8) + Math.cos(angle) * 12) * sf, (y + 12.5 + (Math.sin(angle - Math.PI / 2) * 8) + Math.sin(angle) * 12) * sf);
      ctx.lineTo((x + 12.5 + (Math.cos(angle - Math.PI / 2) * 8) + Math.cos(angle) * 38) * sf, (y + 12.5 + (Math.sin(angle - Math.PI / 2) * 8) + Math.sin(angle) * 38) * sf);
      ctx.stroke();
      for (var dorn = 0; dorn < 5; dorn ++) {
        ctx.fillStyle = "rgba(255, 80, 0, 0.85)";
        var offset = 12 + ((this.eotDrawWaitTime / 4) % 5) + dorn * 5
        ctx.beginPath();
        ctx.moveTo(((x + 12.5 + Math.cos(angle) * offset) + Math.cos(angle) * 2) * sf, ((y + 12.5 + Math.sin(angle) * offset) + Math.sin(angle) * 2) * sf);
        ctx.lineTo(((x + 12.5 + Math.cos(angle) * offset) + Math.cos(angle) * -2 + Math.cos(angle + Math.PI / 2) * 5) * sf, ((y + 12.5 + Math.sin(angle) * offset) +  + Math.sin(angle) * -2 + Math.sin(angle + Math.PI / 2) * 5) * sf);
        ctx.lineTo(((x + 12.5 + Math.cos(angle) * offset) + Math.cos(angle) * -2 + Math.cos(angle - Math.PI / 2) * 5) * sf, ((y + 12.5 + Math.sin(angle) * offset) +  + Math.sin(angle) * -2 + Math.sin(angle - Math.PI / 2) * 5) * sf);
        ctx.fill();
      }












      




    };




    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(220, 120, 0)";
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      } else {
        a = 0;
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
      a += Math.PI / 1.5;
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
      a += Math.PI / 1.5;
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
      ctx.fill();
    }
  } else if (this.type == "drill s head") {
    this.health = 3;
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.hasCompositeInventory = true;
    this.inventory = [];
    this.inventorySize = 2;
    this.energy = 0;
    this.hasEot = true;
    this.composite = [];
    this.rotOffset = 0;
    this.nextDrop = "stone";
    this.turnProgress = 0;

    this.pushItem = function(item) {
    if (this.composite.length) {
		console.log("yay");
      if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
        this.composite[0].inventory.push(item);
        return true;
      }
    } else {
      return false;
    }
  }




    this.compositeInventoryPush = function(input) {
      if (this.composite.length > 0) {
        if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
          this.composite[0].inventory.push(input);
          return(true);
        }
      }
      return(false);
    };
    this.returnInventory = function() {
      if (this.composite.length > 0) {
        return(this.composite[0].inventory);
      } else {
        return(this.inventory);
      }
    };
    this.compositeSiphon = function() {
      if (this.composite) {
        if (this.composite[0].inventory.length > 0) {
          return(this.composite[0].inventory.pop());
        }
      } else if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    };
    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    };
    this.compositeDeath = function() {
      if (this.composite.length) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };
    
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(0, 80, 0)";
      ctx.beginPath();
      ctx.moveTo(x * sf, y * sf);
      ctx.lineTo((x + 25) * sf, y * sf);
      ctx.lineTo((x + 25) * sf, (y + 25) * sf);
      ctx.lineTo(x * sf, (y + 25) * sf);
      ctx.lineTo(x * sf, y * sf);
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      
      ctx.fillStyle = "rgb(130, 130, 130)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();




      ctx.strokeStyle = "rgb(30, 30, 30)";
      ctx.lineWidth = 1.5 * sf;
      var a = this.rotOffset;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 9) * sf, (y + 12.5 + Math.sin(a) * 9) * sf);
      for(var going = 0; going < 16; going ++) {
        a += Math.PI / 4;
        ctx.lineTo((x + 12.5 + Math.cos(a) * (9 - going / 2)) * sf, (y + 12.5 + Math.sin(a) * (9 - going / 2)) * sf);
      }
      ctx.stroke();




      //check for composite




      if (this.composite.length < 1) {
        var t;
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.direction == "left") {
          t = accessPoint(this.x + 1, this.y, this.level);
        } else {
          t = accessPoint(this.x - 1, this.y, this.level);
        }
        if (t) {
          if (t.type == "drill s body") {
            this.composite.push(t);
          }
        }
      }
    };




    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      var t = 0;
      if (this.composite.length == 0) {
		for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
        }
      } else {
		for (var b = 0; b < this.composite[0].inventory.length; b ++) {
          if (this.composite[0].inventory[b] == "energy") {
            this.composite[0].inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.composite[0].inventory[b] == "glass") {
		  	this.energy ++;
		  }
        }
      }
      if (this.energy > 0) {
        if (this.composite.length > 0) {
          if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
            var drop = this.nextDrop;
            this.composite[0].inventory.push(drop);
          } else {
            this.inventory.push(drop);
          }
        } else {
          this.inventory.push(drop);
        }
        this.energy --;
      }
      this.turnProgress ++;
      if (this.turnProgress % 4 == 1) {
        this.nextDrop = "gold";
      } else {
        this.nextDrop = "stone";
      }
    };




    this.eotDraw = function(time, x, y) {
      this.rotOffset += Math.PI / 20;
      var angle = rand(Math.PI * 2);
      var hue = 50 + ran(125);
      particles.push(new particle(x + 12.5, y + 12.5, 2 + rand(2), 25 + ran(10), {velocity: {mx: Math.cos(angle) * 2, my: Math.sin(angle) * 2}, color: "rgb(" + hue + ", " + hue + ", " + hue + ")", shape: "circle"}));
    };




  } else if (this.type == "drill s body") {
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.composite = [];
    this.inventory = [];
    this.inventorySize = 3;
    this.hasCompositeInventory = true;

    this.pushItem = function(item) {
      if (this.inventory) {
        if (this.inventory.length < this.inventorySize) {
          this.inventory.push(item);
          return true;
        }
      }
      return false;
    }


    this.compositeInventoryPush = function(input) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(input);
        return true;
      }
      return false;
    };
    this.returnInventory = function() {
      return(this.inventory);
    };
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    };
    this.compositeTakeDamage = function(dmg) {
		console.log("aaa");
      	if (this.composite.length > 0) {
		  	this.composite[0].health -= dmg;
	  		if (this.composite[0].health <= 0) {
	  			this.composite[0].die();
	  		}
      	}
    };
    this.compositeDeath = function() {
      if (this.composite.length > 0) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };




    this.draw = function(x, y) {
      ctx.strokeStyle = "rgb(70, 140, 70)";
      ctx.lineWidth = 4 * sf;
      ctx.strokeRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.fillStyle = "rgb(35, 70, 35)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.fillStyle = "rgb(125, 125, 125)";
      ctx.beginPath();
      ctx.arc((x + 10) * sf, (y + 8) * sf, 4 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 16) * sf, (y + 6) * sf, 2.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 6) * sf, (y + 16) * sf, 3.25 * sf, 0, Math.PI * 2, false);
      ctx.fill();




      if (this.composite.length < 1) {
        var t;
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else if (this.direction == "left") {
          t = accessPoint(this.x - 1, this.y, this.level);
        } else {
          t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.type == "drill s head") {
            this.composite.push(t);
          }
        }
      }
    };
  } else if (this.type == "smelter info") {
    this.health = 5;
    this.hasCompositeHealth = true;
    this.inventory = [];
    this.inventorySize = 6;
    this.hasEot = true;
    this.isComposite = true;
    this.hasCompositeInventory = false;
    this.composite = [];


    this.compositeIndex = {
      input: null,
      output: null
    };
    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    }




    this.compositeDeath = function() {
      if (this.compositeIndex.input) {
        for(var gong = 0; gong < this.compositeIndex.input.length; gong ++) {
          var r = getCoordsOnPlatform(this.compositeIndex.input[gong].x, this.compositeIndex.input[gong].y);
          r.platform.grid[r.x - 1][r.y - 1] = 0;
        }
      }
      if (this.compositeIndex.output) {
        var r = getCoordsOnPlatform(this.compositeIndex.output.x, this.compositeIndex.output.y);
        r.platform.grid[r.x - 1][r.y - 1] = 0;
      }
      var r = getCoordsOnPlatform(this.x, this.y);
      r.platform.grid[r.x - 1][r.y - 1] = 0;
    }




    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(220, 150, 80)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgb(110, 75, 40)";
      ctx.lineWidth = 2 * sf;
      if (this.direction == "up") {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.stroke();




        //composite locating
        if (this.compositeIndex.input == null) {
          var found = false;
          var t = accessPoint(this.x - 1, this.y, this.level);
          
          if (t) {
            if (t.type == "smelter input") {
              found = true;
              this.compositeIndex.input = [t];
            }
          }
          var t = accessPoint(this.x, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter input") {
              if (found) {
                this.compositeIndex.input.push(t);
              } else {
                this.compositeIndex.input = [t];
              }
            }
          }
        } else if (this.compositeIndex.input.length < 2) {
          if (this.compositeIndex.input.x == this.x - 1) {
            var t = accessPoint(this.x, this.y - 1, this.level);
          } else {
            var t = accessPoint(this.x - 1, this.y, this.level);
          }
          if (t) {
            if (t.type == "smelter input") {
              this.compositeIndex.input.push(t);
            }
          }
        }
        if (this.compositeIndex.output == null) {
          var t = accessPoint(this.x - 1, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter output") {
              this.compositeIndex.output = t;
            }
          }
        }
      } else if (this.direction == "down") {
        ctx.beginPath();
        ctx.moveTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.stroke();




        //composite locating
        if (this.compositeIndex.input == null) {
          var found = false;
          var t = accessPoint(this.x + 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter input") {
              found = true;
              this.compositeIndex.input = [t];
            }
          }
          var t = accessPoint(this.x, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter input") {
              if (found) {
                this.compositeIndex.input.push(t);
              } else {
                this.compositeIndex.input = [t];
              }
            }
          }
        } else if (this.compositeIndex.input.length < 2) {
          if (this.compositeIndex.input.x == this.x + 1) {
            var t = accessPoint(this.x, this.y + 1, this.level);
          } else {
            var t = accessPoint(this.x + 1, this.y, this.level);
          }
          if (t) {
            if (t.type == "smelter input") {
              this.compositeIndex.input.push(t);
            }
          }
        }
        if (this.compositeIndex.output == null) {
          var t = accessPoint(this.x + 1, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter output") {
              this.compositeIndex.output = t;
            }
          }
        }
      } else if (this.direction == "left") {
        ctx.beginPath();
        ctx.moveTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.stroke();




        //composite locating
        if (this.compositeIndex.input == null) {
          var found = false;
          var t = accessPoint(this.x - 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter input") {
              found = true;
              this.compositeIndex.input = [t];
            }
          }
          var t = accessPoint(this.x, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter input") {
              if (found) {
                this.compositeIndex.input.push(t);
              } else {
                this.compositeIndex.input = [t];
              }
            }
          }
        } else if (this.compositeIndex.input.length < 2) {
          if (this.compositeIndex.input.x == this.x - 1) {
            var t = accessPoint(this.x, this.y + 1, this.level);
          } else {
            var t = accessPoint(this.x - 1, this.y, this.level);
          }
          if (t) {
            if (t.type == "smelter input") {
              this.compositeIndex.input.push(t);
            }
          }
        }
        if (this.compositeIndex.output == null) {
          var t = accessPoint(this.x - 1, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter output") {
              this.compositeIndex.output = t;
            }
          }
        }
      } else {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.stroke();




        //composite locating
        if (this.compositeIndex.input == null) {
          var found = false;
          var t = accessPoint(this.x + 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter input") {
              found = true;
              this.compositeIndex.input = [t];
            }
          }
          var t = accessPoint(this.x, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter input") {
              if (found) {
                this.compositeIndex.input.push(t);
              } else {
                this.compositeIndex.input = [t];
              }
            }
          }
        } else if (this.compositeIndex.input.length < 2) {
          if (this.compositeIndex.input.x == this.x + 1) {
            var t = accessPoint(this.x, this.y - 1, this.level);
          } else {
            var t = accessPoint(this.x + 1, this.y, this.level);
          }
          if (t) {
            if (t.type == "smelter input") {
              this.compositeIndex.input.push(t);
            }
          }
        }
        if (this.compositeIndex.output == null) {
          var t = accessPoint(this.x + 1, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter output") {
              this.compositeIndex.output = t;
            }
          }
        }
      }
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.fillRect((x + 4) * sf, (y + 7) * sf, 17 * sf, 12 * sf);
      ctx.strokeStyle = "rgb(30, 170, 30)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 10) * sf);
      ctx.lineTo((x + 19) * sf, (y + 10) * sf);
      ctx.moveTo((x + 6) * sf, (y + 13) * sf);
      ctx.lineTo((x + 19) * sf, (y + 13) * sf);
      ctx.moveTo((x + 6) * sf, (y + 16) * sf);
      ctx.lineTo((x + 12) * sf, (y + 16) * sf);
      ctx.stroke();
    };




    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      if (this.compositeIndex.input != null) {
        for(var shaker = 0; shaker < this.compositeIndex.input.length; shaker ++) {
          if (this.compositeIndex.input[shaker] != 0) {
            for(var blaker = 0; blaker < this.compositeIndex.input[shaker].inventory.length; blaker ++) {
              if (this.compositeIndex.input[shaker].inventory.length > 0 && this.inventory.length < this.inventorySize) {
                this.inventory.push(this.compositeIndex.input[shaker].inventory.pop());
                blaker --;
              }
            }
          }
        }
          invCount = {
			wood: 0,
            gold: 0,
			sand: 0
          };
          for (var shaker = 0; shaker < this.inventory.length; shaker ++) {
            if (this.inventory[shaker] == "gold") {
              invCount.gold ++;
            } else if (this.inventory[shaker] == "sand") {
              invCount.sand ++;
            } else if (this.inventory[shaker] == "wood") {
              invCount.wood ++;
            }
          }

          while (invCount.gold > 0) {
            if (this.compositeIndex.output) {
              if (this.compositeIndex.output.inventory.length < this.compositeIndex.output.inventorySize) {
                this.compositeIndex.output.inventory.push("alloy");
              } else {
                this.inventory.push("alloy");
              }
            } else {
              this.inventory.push("alloy");
            }
			var a = 1;
            for (var shaker = 0; shaker < this.inventory.length; shaker ++) {
              if (this.inventory[shaker] == "gold") {
                if (a > 0) {
				  a --;
                  invCount.gold --;
                  this.inventory.splice(shaker, 1);
                  shaker --;
                }
              }
            }
          }
		  
		  while (invCount.wood > 0) {
            if (this.compositeIndex.output) {
              if (this.compositeIndex.output.inventory.length < this.compositeIndex.output.inventorySize) {
                this.compositeIndex.output.inventory.push("charcoal");
              } else {
                this.inventory.push("charcoal");
              }
            } else {
              this.inventory.push("charcoal");
            }
			var a = 1;
            for (var shaker = 0; shaker < this.inventory.length; shaker ++) {
              if (this.inventory[shaker] == "wood") {
                if (a > 0) {
				  a --;
                  invCount.wood --;
                  this.inventory.splice(shaker, 1);
                  shaker --;
                }
              }
            }
          }
		  
		  while (Math.floor(invCount.sand / 2) > 0) {
            if (this.compositeIndex.output) {
              if (this.compositeIndex.output.inventory.length < this.compositeIndex.output.inventorySize) {
                this.compositeIndex.output.inventory.push("glass");
              } else {
                this.inventory.push("glass");
              }
            } else {
              this.inventory.push("glass");
            }
			var a = 2;
            for (var shaker = 0; shaker < this.inventory.length; shaker ++) {
              if (this.inventory[shaker] == "sand") {
                if (a > 0) {
				  a --;
                  invCount.sand --;
                  this.inventory.splice(shaker, 1);
                  shaker --;
                }
              }
            }
          }
      }
    };
    this.eotDraw = function(time, x, y) {};
  } else if (this.type == "smelter input") {
    this.hasCompositeHealth = true;
    this.inventory = [];
    this.inventorySize = 2;
    this.isComposite = true;
    this.composite = [];
    this.mainComposite = 0;




    this.compositeTakeDamage = function(dmg) {
      if (this.mainComposite) {
		  this.mainComposite.health -= dmg;
	  	if (this.mainComposite.health <= 0) {
	 		this.mainComposite.die();
	  	}
      }
    };
    
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(220, 150, 80)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgb(110, 75, 40)";
      ctx.lineWidth = 2 * sf;
      if (this.direction == "up") {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.stroke();




        ctx.fillStyle = "rgb(70, 5, 20)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 19) * sf, (y + 21) * sf);
        ctx.lineTo((x + 11.5) * sf, (y + 13) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 19) * sf);
        ctx.lineTo((x + 13) * sf, (y + 11.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 13) * sf);
        ctx.lineTo((x + 13) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 4) * sf);
        ctx.fill();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x - 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
          var t = accessPoint(this.x, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else if (this.direction == "down") {
        ctx.beginPath();
        ctx.moveTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.stroke();




        ctx.fillStyle = "rgb(70, 5, 20)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 6) * sf, (y + 4) * sf);
        ctx.lineTo((x + 13.5) * sf, (y + 12) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 4) * sf, (y + 6) * sf);
        ctx.lineTo((x + 12) * sf, (y + 13.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12) * sf, (y + 21) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.fill();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x + 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
          var t = accessPoint(this.x, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else if (this.direction == "left") {
        ctx.beginPath();
        ctx.moveTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.stroke();




        ctx.fillStyle = "rgb(70, 5, 20)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 19) * sf, (y + 4) * sf);
        ctx.lineTo((x + 11.5) * sf, (y + 12) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 21) * sf, (y + 6) * sf);
        ctx.lineTo((x + 13) * sf, (y + 13.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12) * sf);
        ctx.lineTo((x + 13) * sf, (y + 21) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.fill();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x - 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
          var t = accessPoint(this.x, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.stroke();




        ctx.fillStyle = "rgb(70, 5, 20)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 6) * sf, (y + 21) * sf);
        ctx.lineTo((x + 13.5) * sf, (y + 13) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 19) * sf);
        ctx.lineTo((x + 12) * sf, (y + 11.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 4) * sf);
        ctx.fill();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x + 1, this.y, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
          var t = accessPoint(this.x, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      }
    };
  } else if (this.type == "smelter output") {
    this.hasCompositeHealth = true;
    this.inventory = [];
    this.inventorySize = 2;
    this.isComposite = true;
    this.composite = [];
    this.mainComposite = 0;




    this.compositeTakeDamage = function(dmg) {
      if (this.mainComposite) {
        this.mainComposite.health -= dmg;
		  if (this.mainComposite.health <= 0) {
		  	this.mainComposite.die();
		  }
      }
    };
    
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(220, 150, 80)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgb(110, 75, 40)";
      ctx.lineWidth = 2 * sf;
      if (this.direction == "up") {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.stroke();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x - 1, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else if (this.direction == "down") {
        ctx.beginPath();
        ctx.moveTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.stroke();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x + 1, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else if (this.direction == "left") {
        ctx.beginPath();
        ctx.moveTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.stroke();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x - 1, this.y + 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      } else {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.stroke();
        if (this.mainComposite == 0) {
          var t = accessPoint(this.x + 1, this.y - 1, this.level);
          if (t) {
            if (t.type == "smelter info") {
              this.mainComposite = t;
            }
          }
        }
      }
      ctx.fillStyle = "rgb(120, 120, 120)";
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(60, 35, 20)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(20, 20, 20)";
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
    }
  } else if (this.type == "piercer") {
    this.health = 2;
    this.energy = 0;
    this.range = 6;
    this.inventory = [];
    this.inventorySize = 2;
    this.hasAction = true;
    this.hasEot = true;
    this.drawingAction = false;




    this.draw = function(x, y) {
      if (this.direction == "up") {
        ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 23) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 23) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(20, 30, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 8.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 16.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(200, 200, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(130, 230, 255)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 2) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 2) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(100, 130, 230)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.stroke();
      } else if (this.direction == "down") {
        ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 2) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 2) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(20, 30, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 8.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 20) * sf);
        ctx.lineTo((x + 2) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 16.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 20) * sf);
        ctx.lineTo((x + 23) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(200, 200, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 21) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 2) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 21) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 23) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(130, 230, 255)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 23) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 23) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(100, 130, 230)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.stroke();
      } else if (this.direction == "left") {
        ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 13) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 13) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(20, 30, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 8.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 5) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 16.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 5) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(200, 200, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(130, 230, 255)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 12) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 12) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(100, 130, 230)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 12) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 12) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(20, 30, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 8.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 20) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 16.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 20) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(200, 200, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(130, 230, 255)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 13) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 13) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(100, 130, 230)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.stroke();
      }
    };
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
      }
    };
    this.eotDraw = function(x, y) {
      particles.push(new particle(x + ran(25), y + ran(25), 1 + ran(7), 3, {color: "rgba(255, 255, 0, " + (rand(1)) + ")", shape: "circle"}));
    };
	
	this.distanceTravelled = 6;
	
    this.action = function() {
      if (this.energy >= 2) {
        this.energy -= 2;
        this.drawingAction = true;

        var ox = 0;
        var oy = 0;
        if (this.direction == "up") {
          oy = -1;
        } else if (this.direction == "down") {
          oy = 1;
        } else if (this.direction == "left") {
          ox = -1;
        } else {
          ox = 1;
        }
		this.distanceTraveled = this.range;
        for(var gong = 0; gong < this.range; gong ++) {
          var t = accessPoint(this.x + (ox * (gong + 1)), this.y + (oy * (gong + 1)), this.level);
          if (t) {
            this.distanceTraveled = t.continueBeam(1, {x: ox, y: oy}, gong + 1, this.range - gong - 1, this.player) - 1;
			break;
          }
        }
      }
    };
    this.actionDraw = function(t, x, y) {
      if (this.drawingAction) {
        var a = 0;
        if (this.direction == "up") {
          a = Math.PI * -0.5;
        } else if (this.direction == "down") {
          a = Math.PI * 0.5;
        } else if (this.direction == "left") {
          a = Math.PI;
        }
        if (t < 30) {
          ctx.strokeStyle = "rgba(100, 160, 255, 0.7)";
          ctx.lineWidth = 2 * sf;
        } else {
          ctx.strokeStyle = "rgba(100, 160, 255, " + ((60 - t) / 30 * 0.7) + ")";
          ctx.lineWidth = ((60 - t) / 30 * 2) * sf;
        }
        if (this.activationTime >= 60) {
			this.isActivating = false;
			this.activationTime = 0;
		}
        ctx.beginPath();
        ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5) * sf);
        ctx.lineTo((x + 12.5 + Math.cos(a) * (12.5 + 25 * this.distanceTraveled)) * sf, (y + 12.5 + Math.sin(a) * (12.5 + 25 * this.distanceTraveled)) * sf);
        ctx.stroke();
      }
    }
  } else if (this.type == "alpha ray") {
    this.health = 2;
    this.energy = 0;
    this.inventory = [];
    this.inventorySize = 2;
    this.hasEot = true;
    this.hasAction = true;
    this.drawingAction = false;
    this.range = 20;
    this.dist = 0;
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(150, 0, 0)";
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      ctx.beginPath();
      ctx.arc((x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 12.5 - Math.sin(a) * 1.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(255, 50, 20)";
      ctx.font = (20 * sf) + "px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("α", (x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 16.5 - Math.sin(a) * 1.5) * sf);




      ctx.fillStyle = "rgb(120, 120, 120)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * -0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * -0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * -0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * -0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ////////////////////////////////////////////////////////////////////
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * 0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * 0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * 0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * 0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 12) * sf, (y + 12.5 + Math.sin(a) * 12) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(250, 0, 0)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 14) * sf, (y + 12.5 + Math.sin(a) * 14) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(255, 90, 50)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 16) * sf, (y + 12.5 + Math.sin(a) * 16) * sf, 1 * sf, 0, Math.PI * 2, false);
      ctx.fill();
    };
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
      }
    }
    this.action = function() {
      if (this.energy >= 2) {
        this.energy -= 2;
        this.drawingAction = true;
        var ox = 0;
        var oy = 0;
        if (this.direction == "up") {
          oy = -1;
        } else if (this.direction == "down") {
          oy = 1;
        } else if (this.direction == "left") {
          ox = -1;
        } else {
          ox = 1;
        }
        this.dist = 0;
        for(var gong = 0; gong < this.range; gong ++) {
          var t = accessPoint(this.x + ((gong + 2) * ox), this.y + ((gong + 2) * oy), this.level);
          if (t) {
            t.takeDamage(2, "laser", this.player);
            break;
          }
        }
        this.dist = gong + 1;
      }
    };
    this.actionDraw = function(t, x, y, special) {
      if (this.drawingAction || special) {
        if (!this.dist) {
          var ox = 0;
          var oy = 0;
          if (this.direction == "up") {
            oy = -1;
          } else if (this.direction == "down") {
            oy = 1;
          } else if (this.direction == "left") {
            ox = -1;
          } else {
            ox = 1;
          }
          this.dist = this.range;
          for(var gong = 0; gong < this.range; gong ++) {
            var t = accessPoint(this.x + ((gong + 2) * ox), this.y + ((gong + 2) * oy), this.level);
            if (t) {
              this.dist = gong + 1;
              break;
            }
          }
        }
        if (ran(10) == 0) {
          console.log("t: " + t + ", x: " + x + ", y: " + y + ", special: " + special + ", this.dist: " + this.dist);
        }
        var a = 0;
        if (this.direction == "up") {
          a = Math.PI * -0.5;
        } else if (this.direction == "down") {
          a = Math.PI * 0.5;
        } else if (this.direction == "left") {
          a = Math.PI;
        }
        var alpha = 1;
        if (t > 60) {
          alpha = (120 - t) / 60;
        }
        console.log("alpha: " + alpha);
        if (t >= 120) {
          this.drawingAction = false;
        }
        ctx.strokeStyle = "rgba(255, 0, 0, " + alpha + ")";
        ctx.lineWidth = 2 * alpha * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5) * sf);
        ctx.lineTo((x + 12.5 + Math.cos(a) * (12.5 + this.dist * 25)) * sf, (y + 12.5 + Math.sin(a) * (12.5 + this.dist * 25)) * sf);
        ctx.stroke();
        var points = this.dist * 8;
        console.log("points: " + points);
        ctx.strokeStyle = "rgba(255, 100, 0, " + alpha + ")";
        ctx.beginPath();
        for(var gong = 0; gong < points; gong ++) {
          var ao = gong * Math.PI * 0.25 - (t * Math.PI * 0.08);
          if (gong == 0) {
            ctx.moveTo((x + 12.5 + Math.cos(a) * (12.5 + gong * (25 / 8)) + Math.cos(a + Math.PI * 0.5) * Math.sin(ao) * 4) * sf, (y + 12.5 + Math.sin(a) * (12.5 + gong * (25 / 8)) + Math.sin(a + Math.PI * 0.5) * Math.sin(ao) * 4) * sf);
          } else {
            ctx.lineTo((x + 12.5 + Math.cos(a) * (12.5 + gong * (25 / 8)) + Math.cos(a + Math.PI * 0.5) * Math.sin(ao) * 4) * sf, (y + 12.5 + Math.sin(a) * (12.5 + gong * (25 / 8)) + Math.sin(a + Math.PI * 0.5) * Math.sin(ao) * 4) * sf);
          }
        }
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 255, 0, " + alpha + ")";
        ctx.beginPath();
        for(var gong = 0; gong < points; gong ++) {
          var ao = gong * Math.PI * 0.25 - (t * Math.PI * 0.08);
          if (gong == 0) {
            ctx.moveTo((x + 12.5 + Math.cos(a) * (12.5 + gong * (25 / 8)) + Math.cos(a + Math.PI * -0.5) * Math.sin(ao) * 4) * sf, (y + 12.5 + Math.sin(a) * (12.5 + gong * (25 / 8)) + Math.sin(a + Math.PI * -0.5) * Math.sin(ao) * 4) * sf);
          } else {
            ctx.lineTo((x + 12.5 + Math.cos(a) * (12.5 + gong * (25 / 8)) + Math.cos(a + Math.PI * -0.5) * Math.sin(ao) * 4) * sf, (y + 12.5 + Math.sin(a) * (12.5 + gong * (25 / 8)) + Math.sin(a + Math.PI * -0.5) * Math.sin(ao) * 4) * sf);
          }
        }
        ctx.stroke();
		if (this.activationTime >= 120) {
			this.isActivating = false;
			this.activationTime = 0;
		}
      }
    };
    this.eotDraw = function(x, y) {
      particles.push(new particle(x + ran(25), y + ran(25), 1 + ran(7), 3, {color: "rgba(255, 255, 0, " + (rand(1)) + ")", shape: "circle"}));
    }
  } else if (this.type == "mosquito") {
    this.health = 1;
    this.armed = false;
    this.inventory = [];
    this.inventorySize = 2;
    this.autoOutConfig = "right";
    this.canAutoOut = true;
    this.isAutoOut = false;
    this.hasEot = true;
    this.hasAction = true;
    this.offset = 0;
    this.offsetTimer = 0;
    this.flying = false;
    this.range = 12;
    this.flyDistance = 0;
    this.target = false;
	this.turnPlaced = turn;

    this.draw = function(x, y) {
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      x += Math.cos(a) * this.offset;
      y += Math.sin(a) * this.offset;
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(50, 50, 50)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 255, 255)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(180, 180, 180)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = 1.6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgb(80, 80, 80)";
      if (this.armed) {
        ctx.fillStyle = "rgb(200, 0, 0)";
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.stroke();




      //flying!
      if (this.flying) {
        this.offsetTimer ++;
        if (this.offsetTimer <= 90) {
          this.offset = rand(4.9) - 2.5;
        } else {
          this.offset += Math.pow(2.5, (-90 + this.offsetTimer) / 30);
        }
        if (this.offset >= this.flyDistance) {
          if (this.target) {
			  var d = 1;
			if (turn > this.turnPlaced) {
				var d = 2;
			}
            this.target.takeDamage(d, "missile", this.player);
          }
          this.die();
          for(var gong = 0; gong < 30; gong ++) {
            var na = rand(Math.PI * 2);
            var speed = 1 + rand(1.5);
            particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 10 + ran(8), 30 + ran(15), {color: "rgba(0, 0, 0, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
            var na = rand(Math.PI * 2);
            var speed = 3 + rand(2.5);
            particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 4 + ran(5), 20 + ran(10), {color: "rgba(255, " + ran(255) + ", 0, " + (rand(0.25) + 0.75) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
          }
        }
        var na = a + Math.PI * 0.65 + rand(Math.PI * 0.7);
        var speed = 1 + rand(1.5);
        particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 10 + ran(8), 30 + ran(15), {color: "rgba(0, 0, 0, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
        var na = a + Math.PI * 0.75 + rand(Math.PI * 0.5);
        var speed = 3 + rand(2.5);
        particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 4 + ran(5), 20 + ran(10), {color: "rgba(255, " + ran(255) + ", 0, " + (rand(0.25) + 0.75) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
      }
    };
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
	  for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy" && !this.armed) {
            this.inventory.splice(b, 1);
            this.armed = true;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.armed = true;
		  }
      }
      if (this.isAutoOut && this.inventory.length > 0) {
        var t;
        if (this.autoOutConfig == "up") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.autoOutConfig == "left") {
          t = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.autoOutConfig == "down") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else {
          t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.hasCompositeInventory) {
            var l = this.inventory.pop();
            if (!t.compositeInventoryPush(l)) {
              this.inventory.push(l);
            }
          } else if (t.inventory) {
            if (t.inventory.length < t.inventorySize) {
              var l = this.inventory.pop();
              t.inventory.push(l);
            }
          }
        }
      }
    };
    this.eotDraw = function(x, y) {
      particles.push(new particle(x + ran(25), y + ran(25), 1 + ran(7), 3, {color: "rgba(255, " + ran(255) + ", 0, " + (rand(1)) + ")", shape: "circle"}));
    };
    this.action = function() {
      if (this.armed) {
        this.flying = true;
        var ox = 0;
        var oy = 0;
        if (this.direction == "up") {
          oy = -1;
        } else if (this.direction == "down") {
          oy = 1;
        } else if (this.direction == "left") {
          ox = -1;
        } else {
          ox = 1;
        }
        for(var gong = 0; gong < this.range; gong ++) {
          var t = accessPoint(this.x + (ox * (gong + 1)), this.y + (oy * (gong + 1)), this.level);
          if (t) {
            console.log(gong);
            this.target = t;
            break;
          }
        }
        this.flyDistance = gong * 25 + 5;
		var d = 1;
		if (this.turnPlaced < turn) {
			d = 2;
		}
		projs.push(new proj((this.x - 1) * 25, (this.y - 1) * 25, d, "mosquito", this.player, this.level, {distance: this.flyDistance, target: this.target, direction: this.direction}));
		if (isMultiplayer) {
			send_action("makeProjectile", {x: (this.x - 1) * 25, y: (this.y - 1) * 25, dmg: d, type: "mosquito", level: this.level, other: {distance: this.flyDistance, target: this.target, direction: this.direction}});
		}
		this.armed = false;
		this.die();
      }
    }
    this.actionDraw = function(t, x, y) {
      //doing in draw function!!
    }
  } else if (this.type == "drill m battery") {
    this.isComposite = true;
    this.health = 1;
    this.inventory = [];
    this.inventorySize = 2;
    this.composite = [];
    this.compositeDeath = function() {
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    }

    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(220, 220, 170)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(20, 20, 20)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(80, 20, 20)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(80, 20, 20)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.stroke();
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13) * sf, (y + 12.5 + Math.sin(a) * 13) * sf);
      ctx.stroke();
    };
  } else if (this.type == "drill m body") {
    this.health = 3;
    this.isComposite = true;
    this.inventory = [];
    this.inventorySize = 4;
    this.composite = [];
    this.compositeIndex = {
      c1: null,
      c2: null
    };
    this.drillAngleOffset = 0;
    this.energy = 0;
    this.hasEot = true;
    this.mode = 1;
    this.modeList = ["1 stone 1 gold", "3 stone", "1 alloy"];
    this.compositeDeath = function() {
      if (this.compositeIndex.c1) {
        this.compositeIndex.c1.die();
      }
      if (this.compositeIndex.c2) {
        this.compositeIndex.c2.die();
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    }




    this.draw = function(x, y) {
      if (this.compositeIndex.c1 == null) {
        if (this.direction == "up") {
          var t = accessPoint(this.x, this.y - 1, this.level);
          if (t) {
            console.log(t.direction);
          }
        } else if (this.direction == "down") {
          var t = accessPoint(this.x, this.y + 1, this.level);
        } else if (this.direction == "left") {
          var t = accessPoint(this.x - 1, this.y, this.level);
        } else {
          var t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.type == "drill m battery") {
            this.compositeIndex.c1 = t;
          }
        }
      }
      if (this.compositeIndex.c2 == null) {
        if (this.direction == "up") {
          var t = accessPoint(this.x + 1, this.y, this.level);
          if (t) {
            console.log(t.direction);
          }
        } else if (this.direction == "down") {
          var t = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.direction == "left") {
          var t = accessPoint(this.x, this.y - 1, this.level);
        } else {
          var t = accessPoint(this.x, this.y + 1, this.level);
        }
        if (t) {
          if (t.type == "drill m battery") {
            this.compositeIndex.c2 = t;
          }
        }
      }
      ctx.fillStyle = "rgb(190, 195, 175)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.fillStyle = "rgb(160, 170, 140)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(40, 40, 40)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();




      ctx.lineWidth = 1 * sf;
      ctx.strokeStyle = "rgb(20, 20, 20)";
      ctx.beginPath();
      var a = this.drillAngleOffset;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
      ctx.beginPath();
      var a = this.drillAngleOffset + Math.PI;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
    };




    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      if (this.compositeIndex.c1) {
        if (this.compositeIndex.c1.inventory.length > 0) {
		  for (var b = 0; b < this.compositeIndex.c1.inventory.length; b ++) {
	          if (this.compositeIndex.c1.inventory[b] == "energy") {
	            this.compositeIndex.c1.inventory.splice(b, 1);
	            this.energy ++;
				b --;
	          } else if (this.compositeIndex.c1.inventory[b] == "glass") {
			  	this.energy ++;
			  }
	      }
        }
      }
      if (this.compositeIndex.c2) {
        if (this.compositeIndex.c2.inventory.length > 0) {
		  for (var b = 0; b < this.compositeIndex.c2.inventory.length; b ++) {
	          if (this.compositeIndex.c2.inventory[b] == "energy") {
	            this.compositeIndex.c2.inventory.splice(b, 1);
	            this.energy ++;
				b --;
	          } else if (this.compositeIndex.c2.inventory[b] == "glass") {
			  	this.energy ++;
			  }
	      }
        }
      }
      if (this.energy >= 2) {
        this.energy -= 2;
        if (this.mode == 1) {
          if (this.inventory.length < this.inventorySize) {
            this.inventory.push("stone");
          }
          if (this.inventory.length < this.inventorySize) {
            this.inventory.push("gold");
          }
        } else if (this.mode == 2) {
          for(var gong = 0; gong < 3; gong ++) {
            if (this.inventory.length < this.inventorySize) {
              this.inventory.push("stone");
            }
          }
        } else {
          if (this.inventory.length < this.inventorySize) {
            this.inventory.push("alloy");
          }
        }
      }
    };
    this.eotDraw = function(x, y) {
      this.drillAngleOffset += Math.PI * rand(0.02) + Math.PI * 0.05;
    };
  } else if (this.type == "artillery") {
    this.health = 6; // 6
    this.inventory = ["alloy"];
    if (devMode) {
      this.inventory = ["alloy", "alloy", "alloy", "alloy", "alloy", "alloy", "alloy", "alloy", "alloy", "alloy"];
    }
    this.inventorySize = 4;
    this.isComposite = true;
    this.hasAction = true;
    this.hasTargeting = true;
    this.targets = [];
    this.maxTargets = 0;
    this.shooting = false;
    this.shootWait = 0;
    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    }
    this.compositeInventoryPush = function(item) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(item);
        return(true);
      }
      return(false);
    }
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    }
    this.compositeDeath = function() {
      var things = [accessPoint(this.x + 1, this.y, this.level), accessPoint(this.x + 1, this.y + 1, this.level), accessPoint(this.x, this.y + 1, this.level)];
      for(var gong = 0; gong < things.length; gong ++) {
        console.log(things[gong]);
        if (things[gong] != 0) {
          if (things[gong].type == "artillery pointer cardinal" || things[gong].type == "artillery pointer diagonal") {
            var t = getCoordsOnPlatform(things[gong].x, things[gong].y);
            t.platform.grid[t.x - 1][t.y - 1] = 0;
          }
        }
        var t = getCoordsOnPlatform(this.x, this.y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
    }
    this.draw = function(x, y) {
      this.maxTargets = 0;
      for(var gong = 0; gong < this.inventory.length; gong ++) {
        if (this.inventory[gong] == "alloy") {
          this.maxTargets ++;
        }
      }
      var sum = 0;
      for(var gong = 0; gong < this.targets.length; gong ++) {
        sum += this.targets[gong].a;
      }
      while(this.maxTargets < sum) {
        this.targets[this.targets.length - 1].a --;
        if (this.targets[this.targets.length - 1].a <= 0) {
          this.targets.pop();
        }
        sum --;
      }
      var sum = 0;
      for(var gong = 0; gong < this.targets.length; gong ++) {
        sum += this.targets[gong].a;
      }
      if (this.shooting) {
        if (this.maxTargets > 0 && this.targets.length > 0) {
          if (this.shootWait <= 0) {
            this.shootWait = 35;
            for(var gong = 0; gong < 30; gong ++) {
              var angle = Math.PI * -0.65 + rand(Math.PI * 0.3);
              var speed = 1.5 + rand(6);
              particles.push(new particle(x + 25, y - 10, 5 + rand(3), 10 + ran(30), {color: "rgb(255, " + ran(255) + ", 0)", shape: "circle", velocity: {mx: Math.cos(angle) * speed, my: Math.sin(angle) * speed}}));
            }
            console.log(this.targets[0])
            projs.push(new proj(0, 0, 2, "artillery shell", this.player, this.level, {finalX: this.targets[0].x + 1, finalY: this.targets[0].y + 1, height: -600, secondaryDmg: 1}));
            if (isMultiplayer) {
				send_action("makeProjectile", {x: 0, y: 0, dmg: 2, type: "artillery shell", level: this.level, other: {finalX: this.targets[0].x + 1, finalY: this.targets[0].y + 1, height: -600, secondaryDmg: 1}});
			}
			if (this.targets[0].a > 1) {
              this.targets[0].a --;
            } else {
              this.targets.splice(0, 1);
            }
            for(var gong = 0; gong < this.inventory.length; gong ++) {
              if (this.inventory[gong] == "alloy") {
                this.inventory.splice(gong, 1);
                break;
              }
            }
          }
          this.shootWait --;
        } else {
          this.shooting = false;
          console.log("yes very good");
          this.shootWait = 0;
        }
      }
      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 5) * sf);
      ctx.lineTo((x + 25) * sf, (y + 2) * sf);
      ctx.lineTo((x + 47) * sf, (y + 5) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 8) * sf, (y + 37) * sf);
      ctx.lineTo((x + 25) * sf, (y + 30) * sf);
      ctx.lineTo((x + 42) * sf, (y + 37) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgb(100, 100, 100)";
      ctx.beginPath();
      ctx.moveTo((x + 13) * sf, (y + 25) * sf);
      ctx.lineTo((x + 20) * sf, (y + 37) * sf);
      ctx.lineTo((x + 20) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 37) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.lineTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y - 10) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(60, 60, 60)";
      ctx.beginPath();
      ctx.moveTo((x + 20) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 13) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(40, 40, 40)";
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(60, 60, 60)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 4.5 * sf, 2.5 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.fillStyle = "rgb(75, 75, 75)";
      ctx.beginPath();
      ctx.moveTo((x + 18) * sf, (y + 25) * sf);
      ctx.lineTo((x + 32) * sf, (y + 25) * sf);
      ctx.lineTo((x + 27) * sf, (y + 8) * sf);
      ctx.lineTo((x + 23) * sf, (y + 8) * sf);
      ctx.fill();
      //wheels
      ctx.fillStyle = "rgb(130, 50, 0)";
      ctx.fillRect((x + 11) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.fillRect((x + 35) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(60, 20, 0)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 11) * sf, (y + 13) * sf);
      ctx.lineTo((x + 11) * sf, (y + 29) * sf);
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 15) * sf, (y + 13) * sf);
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 35) * sf, (y + 13) * sf);
      ctx.lineTo((x + 35) * sf, (y + 29) * sf);
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 39) * sf, (y + 13) * sf);
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
    };

    this.action = function() {
      this.shooting = true;
    }
    this.actionDraw = function(t, x, y) {

    };









  } else if (this.type == "artillery pointer cardinal") {
    this.isPointer = true;
    this.pointer = 0;
    this.isComposite = true;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.inventory = [];
    this.inventorySize = 3;

    this.pushItem = function(item) {
    if (this.pointer) {
      if (this.pointer.inventory.length < this.pointer.inventorySize) {
        this.pointer.inventory.push(item);
        return true;
      }
    } else {
      return false;
    }
  }
    
    this.compositeTakeDamage = function(dmg) {
      if (this.pointer) {
        this.pointer.health -= dmg;
		  if (this.pointer.health <= 0) {
		  	this.pointer.die();
		  }
      }
    }
    this.compositeInventoryPush = function(item) {
      console.log("somethings happening")
      if (this.pointer) {
        console.log("somethings working")
        if (this.pointer.inventory.length < this.pointer.inventorySize) {
          console.log("should be good")
          this.pointer.inventory.push(item);
          return(true);
        }
      }
      return(false);
    }
    this.compositeSiphon = function() {
      if (this.pointer) {
        if (this.pointer.inventory.length > 0) {
          return(this.pointer.inventory.pop());
        }
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.pointer) {
        this.pointer.compositeDeath();
      }
    }
    this.returnInventory = function() {
      if (this.pointer) {
        return(this.pointer.inventory);
      }
      return(false);
    }
    this.draw = function(x, y) {
      if (this.pointer == 0) {
        var t = accessPoint(this.x + 1, this.y, this.level);
        if (this.direction == "up") {
          var t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.direction == "down") {
          var t = accessPoint(this.x, this.y + 1, this.level);
        } else if (this.direction == "left") {
          var t = accessPoint(this.x - 1, this.y, this.level);
        }
        if (t) {
          if (t.type == "artillery") {
            this.pointer = t;
          }
        }
      }
    }
  } else if (this.type == "artillery pointer diagonal") {
    this.isPointer = true;
    this.pointer = 0;
    this.hasCompositeInventory = true;
    this.hasCompositeHealth = true;
    this.isComposite = true;
    this.inventory = [];
    this.inventorySize = 3;

    this.pushItem = function(item) {
    if (this.pointer) {
      if (this.pointer.inventory.length < this.pointer.inventorySize) {
        this.pointer.inventory.push(item);
        return true;
      }
    } else {
      return false;
    }
  }

    this.compositeTakeDamage = function(dmg) {
      if (this.pointer) {
        this.pointer.health -= dmg;
		  if (this.pointer.health <= 0) {
		  	this.pointer.die();
		  }
      }
    }
    this.compositeInventoryPush = function(item) {
      if (this.pointer) {
        if (this.pointer.inventory.length < this.pointer.inventorySize) {
          this.pointer.inventory.push(item);
          return(true);
        }
      }
      return(false);
    }
    this.compositeSiphon = function() {
      if (this.pointer) {
        if (this.pointer.inventory.length > 0) {
          return(this.pointer.inventory.pop());
        }
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.pointer) {
        this.pointer.compositeDeath();
      }
    }
    this.draw = function(x, y) {
      if (this.pointer == 0) {
        var t = accessPoint(this.x + 1, this.y - 1, this.level);
        if (this.direction == "up") {
          var t = accessPoint(this.x - 1, this.y - 1, this.level);
        } else if (this.direction == "down") {
          var t = accessPoint(this.x + 1, this.y + 1, this.level);
        } else if (this.direction == "left") {
          var t = accessPoint(this.x - 1, this.y + 1, this.level);
        }
        if (t) {
          if (t.type == "artillery") {
            this.pointer = t;
          }
        }
      }
    }
  } else if (this.type == "firing array bp") {
    this.health = 2;
    this.inventory = [];
    this.inventorySize = 4;
    this.hasAction = true;
    
    this.draw = function(x, y) {
      
      ctx.fillStyle = "rgb(80, 170, 240)";
      ctx.fillRect((x + 2) * sf, (y + 2) * sf, 21 * sf, 21 * sf);
      ctx.fillStyle = "rgb(5, 20, 80)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 17.5) * sf, 2.4 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 6) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 19) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(5, 20, 80)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 14.5) * sf);
      ctx.lineTo((x + 6) * sf, (y + 20) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 17.5) * sf);
      ctx.lineTo((x + 19) * sf, (y + 20) * sf);
      ctx.lineTo((x + 19) * sf, (y + 14.5) * sf);
      ctx.stroke();

      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      
      var s = {x: 12.5, y: 14.5}
      var angles = [a - Math.PI * 0.3, a - Math.PI * 0.15, a, a + Math.PI * 0.15, a + Math.PI * 0.3];

      ctx.fillStyle = "rgb(5, 20, 80)";

      for(var gong = 0; gong < angles.length; gong ++) {
        var start = {x: s.x + Math.cos(angles[gong]) * 2.5 + x, y: s.y + Math.sin(angles[gong]) * 2.5 + y};
        var end = {x: s.x + Math.cos(angles[gong]) * 7.5 + x, y: s.y + Math.sin(angles[gong]) * 7.5 + y}
        var a = Math.atan2(end.y - start.y, end.x - start.x);
        var w = 1;
        var b = 3;
        var p = 4;
        ctx.beginPath();
        ctx.moveTo((start.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.lineTo((start.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a) * p) * sf, (end.y + Math.sin(a) * p) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.fill();
      }


    }

    this.action = function() {
      console.log("x: " + this.x + ", y: " + this.y);
      var stone = 0;
      for(var gong = 0; gong < this.inventory.length; gong ++) {
        if (this.inventory[gong] == "stone") {
          stone ++;
        }
      }
      if (stone >= 4) {
        var xo = 0;
        var yo = 0;
        var axo = 0;
        var ayo = 0;
        if (this.direction == "up") {
          yo = -1;
          axo = 1;
        } else if (this.direction == "down") {
          yo = 1;
          axo = -1;
        } else if (this.direction == "left") {
          xo = -1;
          ayo = 1;
        } else {
          xo = 1;
          ayo = -1;
        }
        for(var gong = 0; gong < 5; gong ++) {
          if (gong == 0 || gong == 2 || gong == 4) {
            var type = "alpha ray";
          } else if (gong == 1 || gong == 3) {
            var type = "chipper";
          }
          var x = this.x - (2 * axo) + xo + (gong * axo);
          var y = this.y - (2 * ayo) + yo + (gong * ayo);
          console.log("x: " + x + ", y: " + y);
          var selectedPlatform = getPlatform(x, y)
          var px = getCoordsOnPlatform(x, y).x;
          var py = getCoordsOnPlatform(x, y).y;
          if (accessPoint(x, y) == 0) {
            var p = new piece(x, y, type, 1, this.direction, this.player, "main");
            p.energy += 2;
            selectedPlatform.grid[px - 1][py - 1] = p;
            for(var song = 0; song < this.inventory.length; song ++) {
              if (this.inventory[song] == "stone") {
                this.inventory.splice(song, 1);
                break;
              }
            }
          }
        }
      }
    }
    
    this.actionDraw = function() {

    };
  } else if (this.type == "passive healer") {
    this.health = 2;
    this.hasAction = true;
    this.hasEot = true;
    this.eotcycle = 1;

    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(200, 200, 200)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
    };

    this.action = function() {
      if (this.eotcycle == 0) {
        var targets = [accessPoint(this.x - 1, this.y - 1), accessPoint(this.x - 1, this.y), accessPoint(this.x - 1, this.y + 1), accessPoint(this.x, this.y + 1), accessPoint(this.x + 1, this.y + 1), accessPoint(this.x + 1, this.y), accessPoint(this.x + 1, this.y - 1), accessPoint(this.x, this.y - 1)];
        for(var gong = 0; gong < targets.length; gong ++) {
          if (targets[gong]) {
            targets[gong].takeDamage(-1, "heal", this.player);
          }
        }
        this.eotcycle = 2;
      }
    }
    this.actionDraw = function(t, x, y) {
      if (t < 45) {
        var alpha = t / 67.5;
      } else if (t < 90) {
        var alpha = 0.666;
      } else {
        var alpha = (135 - t) / 67.5;
      }
      var g = ctx.createRadialGradient((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, (x + 12.5) * sf, (y + 12.5) * sf, 50 * sf);
      g.addColorStop(0, "rgba(0, 200, 0, 0)");
      g.addColorStop(0.5, "rgba(0, 200, 0," + alpha + ")");
      g.addColorStop(1, "rgba(0, 200, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 50 * sf, 0, Math.PI * 2, false);
      ctx.fill();
	  
	  if (this.activationTime >= 135) {
			this.isActivating = false;
			this.activationTime = 0;
		}
    };
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      if (this.eotcycle > 0) {
        this.eotcycle --;
      }
    };
    this.eotDraw = function(x, y) {

    };
  } else if (this.type == "alloy healer") {
    this.health = 1;
    this.hasEot = true;
    this.autoOutConfig = "right";
    this.isAutoOut = false;
    this.canAutoOut = true;
    this.inventory = [];
    this.inventorySize = 2;

    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(130, 130, 130)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
    };
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      if (this.isAutoOut && this.inventory.length > 0) {
        var t;
        if (this.autoOutConfig == "up") {
          t = accessPoint(this.x, this.y - 1, this.level);
        } else if (this.autoOutConfig == "left") {
          t = accessPoint(this.x - 1, this.y, this.level);
        } else if (this.autoOutConfig == "down") {
          t = accessPoint(this.x, this.y + 1, this.level);
        } else {
          t = accessPoint(this.x + 1, this.y, this.level);
        }
        if (t) {
          if (t.hasCompositeInventory) {
            var l = this.inventory.pop();
            if (l == "alloy") {
              this.healAll();
            }
            if (!t.compositeInventoryPush(l)) {
              this.inventory.push(l);
            }
          } else if (t.inventory) {
            if (t.inventory.length < t.inventorySize) {
              var l = this.inventory.pop();
              if (l == "alloy") {
                this.healAll();
              }
              t.inventory.push(l);
            }
          }
        }
      }
    };
    this.healAll = function() {
      var targets = [accessPoint(this.x - 1, this.y), accessPoint(this.x, this.y + 1), accessPoint(this.x + 1, this.y), accessPoint(this.x, this.y - 1)];
      for(var gong = 0; gong < targets.length; gong ++) {
        if (targets[gong]) {
          targets[gong].takeDamage(-1, "heal", this.player);
        }
      }
    };
    this.eotDraw = function(x, y) {

    };
  } else if (this.type == "woodcutter body") {
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.hasCompositeInventory = true;
    this.composite = [];
    this.inventory = [];
    this.inventorySize = 4;
    this.energy = 0;

    this.compositeTakeDamage = function(dmg) {
      if (this.composite.length > 0) {
        this.composite[0].health -= dmg;
		  if (this.composite[0].health <= 0) {
		  	this.composite[0].die();
		  }
      }
    };
    //Mark: hehe done :3
    this.returnInventory = function() {
      return(this.inventory)
    };
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    };
    this.compositeInventoryPush = function(item) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(item);
        return(true);
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.composite.length) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;

      for (var b = 0; b < this.inventory.length; b ++) {
          if (this.inventory[b] == "energy") {
            this.inventory.splice(b, 1);
            this.energy ++;
			b --;
          } else if (this.inventory[b] == "glass") {
		  	this.energy ++;
		  }
        }

    };

    this.eotDraw = function(x, y) {

    }

    this.draw = function(x, y) {
      if (this.composite.length == 0) {
        var t = accessPoint(this.x + 1, this.y);
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y - 1);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y + 1);
        } else if (this.direction == "left") {
          t = accessPoint(this.x - 1, this.y);
        }

        if (t) {
          if (t.type == "woodcutter saw") {
            this.composite.push(t);
          }
        }
      }
      ctx.fillStyle = "rgb(200, 10, 5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgb(100, 5, 2.5)";
      ctx.lineWidth = 1.5 * sf;
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      var val = Math.sqrt(2);
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(160, 160, 160)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * 7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * -7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();

      ctx.fillStyle = "rgb(255, 40, 40)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * 7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(40, 255, 40)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(40, 255, 40)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * -7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();

    };


  } else if (this.type == "woodcutter saw") {
    this.health = 4;
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.hasCompositeInventory = true;
    this.composite = [];
    this.inventory = [];
    this.inventorySize = 4;
    this.animOffset = 0;

    this.pushItem = function(item) {
    if (this.composite.length) {
		console.log("gilb");
      if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
        this.composite[0].inventory.push(item);
        return true;
      }
    } else {
      return false;
    }
  }

    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    };
    //Mark: hehe done :3
    this.returnInventory = function() {
      if (this.composite.length > 0) {
        return(this.composite[0].inventory);
      }
    };
    this.compositeSiphon = function() {
      if (this.composite.length > 0) {
        return(this.composite[0].inventory.pop());
      }
      return(false);
    };
    this.compositeInventoryPush = function(item) {
      if (this.composite.length > 0) {
        if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
          this.composite[0].inventory.push(item);
          return(true);
        }
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.composite.length) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      if (this.composite.length > 0) {
        var c = this.composite[0];
      
        if (c.energy > 0) {
			console.log("energy");
          c.energy --;
          for(var gong = 0; gong < c.inventory.length; gong ++) {
            if (c.inventory[gong] == "wood") {
				console.log("gilb");
              c.compositeInventoryPush("wood");
              break;
            }
          }

          var t = accessPoint(this.x + 1, this.y);
          if (this.direction == "up") {
            t = accessPoint(this.x, this.y - 1);
          } else 
          if (this.direction == "down") {
            t = accessPoint(this.x, this.y + 1);
          } else if (this.direction == "left") {
            t = accessPoint(this.x - 1, this.y);
          }

          if (t) {
            if (t.health) {
              t.takeDamage(2, "saw", this.player);
            }
          }

        }
      }
    };
    this.eotDraw = function(x, y) {
      this.animOffset += 0.15;
    }

    this.draw = function(x, y) {
      this.animOffset += 0.2;
      if (this.animOffset >= 5) {
        this.animOffset = 0;
      }
      if (this.composite.length == 0) {
        var t = accessPoint(this.x - 1, this.y);
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y + 1);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y - 1);
        } else if (this.direction == "left") {
          t = accessPoint(this.x + 1, this.y);
       } 
        if (t) {
          if (t.type == "woodcutter body") {
            this.composite.push(t);
          }
        }
      }
      var xo = 0;
      var yo = 0;
      var xm = 0;
      var ym = 0;
      if (this.direction == "up") {
        yo = 4;
        xm = 7.5;
      } else if (this.direction == "down") {
        yo = -4;
        xm = 7.5;
      } else if (this.direction == "left") {
        xo = 4;
        ym = 7.5;
      } else {
        xo = -4;
        ym = 7.5;
      }
      var r = 10;
      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }

      ctx.strokeStyle = "rgb(140, 140, 140)";
      ctx.lineWidth = r * 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(140, 140, 140)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, 0, Math.PI * 2, false);
      ctx.fill();

      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = r / 6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * r) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * r) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(190, 190, 190)";
      ctx.lineWidth = r * 0.21 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * (r * 0.72)) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * 0.72 * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * (r * 0.72)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(80, 80, 80)";
      ctx.beginPath();
      var an = this.animOffset / 5 * Math.PI;
      for(var gong = 0; gong < 6; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.fill();

      ctx.beginPath();
      var an = this.animOffset / 5 * Math.PI;
      for(var gong = 0; gong < 8; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.stroke();

      var spikes = [{x: (x + 12.5 + Math.cos(a + Math.PI * 0.5) * r + Math.cos(a) * (-12.5 + (Math.PI * r * 0.333) * this.animOffset / 5)), y: (y + 12.5 + Math.sin(a + Math.PI * 0.5) * r + Math.sin(a) * (-12.5 + (Math.PI * r * 0.333) * this.animOffset / 5)), a: a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a - Math.PI * 0.5) * r + Math.cos(a) * (-12.5 + (Math.PI * r * 0.333) * (5 - this.animOffset) / 5)), y: (y + 12.5 + Math.sin(a - Math.PI * 0.5) * r + Math.sin(a) * (-12.5 + (Math.PI * r * 0.333) * (5 - this.animOffset) / 5)), a: a - Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * this.animOffset + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * this.animOffset + a + Math.PI * 0.5) * r), a: Math.PI / -15 * this.animOffset + a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (this.animOffset + 5) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (this.animOffset + 5) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (this.animOffset + 5) + a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (this.animOffset + 10) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (this.animOffset + 10) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (this.animOffset + 10) + a + Math.PI * 0.5}
      ];

      /*ctx.fillStyle = "rgb(255, 200, 200)";
      ctx.beginPath();
      ctx.arc(spikes[2].x * sf, spikes[2].y * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((spikes[2].x + Math.cos(spikes[2].a) * 30) * sf, (spikes[2].y + Math.sin(spikes[2].a) * 30) * sf, 50 * sf, 0, Math.PI * 2, false);
      ctx.fill();*/
      
      for(var gong = 0; gong < spikes.length; gong ++) {
        ctx.fillStyle = "rgb(130, 130, 130)";
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(80, 80, 80)";
        ctx.lineWidth = r / 6 * sf;
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.stroke();
      }
    }
  } else if (this.type == "polluter input") {
    this.health = 3;
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.composite = [];
    this.inventory = [];
    this.inventorySize = 4;

    this.compositeTakeDamage = function(dmg) {
      this.health -= dmg;
      if (this.health <= 0) {
        this.compositeDeath();
      }
    };
    //Mark: hehe done :3
    this.returnInventory = function() {
      return(this.inventory);
    };
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    };
    this.compositeInventoryPush = function(item) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(item);
        return(true);
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.composite.length) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.draw = function(x, y) {
      if (this.composite.length == 0) {
        var t = accessPoint(this.x + 1, this.y);
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y - 1);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y + 1);
        } else if (this.direction == "left") {
          t = accessPoint(this.x - 1, this.y);
        }
        if (t) {
          if (t.type == "polluter stack") {
            this.composite.push(t);
          }
        }
      }

      ctx.fillStyle = "rgb(150, 0, 0)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }

      ctx.strokeStyle = "rgb(75, 0, 0)";
      ctx.lineWidth = 2.5 * sf;
      var val = Math.sqrt(2) * 0.94;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(75, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 7) * sf, (y + 12.5 + Math.sin(a) * 7) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -4 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -4 + Math.sin(a + Math.PI * 0.5) * 7) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -4 + Math.cos(a + Math.PI * -0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -4 + Math.sin(a + Math.PI * -0.5) * 7) * sf);
      ctx.fill();

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * -0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * -0.5) * 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
      ctx.stroke();
    };

    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      this.hasDoneEot = true;
      var sum = 0;
      for(var gong = 0; gong < this.inventory.length; gong ++) {
        if (this.inventory[gong] == "wood") {
          sum ++;
        }
      }
	  
	  var hasCharcoal = false;
	  for(var gong = 0; gong < this.inventory.length; gong ++) {
	  	if (this.inventory[gong] == "charcoal") {
			hasCharcoal = true;
		}
	  }
	  
      if (sum >= 2) {
        sum = 2;
        for(var gong = 0; gong < this.inventory.length; gong ++) {
          if (this.inventory[gong] == "wood") {
            if (sum > 0) {
              sum --;
              this.inventory.splice(gong, 1);
              gong --;
            } else {
              break;
            }
          }
        }
        for(var gong = 0; gong < 4; gong ++) {
          if (this.composite.length) {
            if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
              this.composite[0].inventory.push("energy");
            }
          }
        }
      } else if (hasCharcoal) {
	  	for(var gong = 0; gong < this.inventory.length; gong ++) {
			if (this.inventory[gong] == "charcoal") {
				this.inventory.splice(gong, 1);
				break;
			}
		}
		for(var gong = 0; gong < 3; gong ++) {
          if (this.composite.length) {
            if (this.composite[0].inventory.length < this.composite[0].inventorySize) {
              this.composite[0].inventory.push("energy");
            }
          }
        }
	  }
    };

    this.eotDraw = function(x, y) {
      
    }
  } else if (this.type == "polluter stack") {
    this.isComposite = true;
    this.hasCompositeHealth = true;
    this.composite = [];
    this.inventory = [];
    this.inventorySize = 4;
    this.hasRouting = true;
    this.currentRouting = [];
    this.origins = [this];
    this.targets = [{x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y - 1}];
    this.routeLimit = 4;

    this.canAutoOut = true;
    this.isAutoOut = false;
    this.autoOutConfig = "right";

    this.hasMovementUpdate = true;
    this.movementUpdate = function() {
      this.origins = [this];
      this.targets = [{x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y - 1}];
    };
    
    this.compositeTakeDamage = function(dmg) {
      if (this.composite.length) {
        this.composite[0].health -= dmg;
		  if (this.composite[0].health <= 0) {
		  	this.composite[0].die();
		  }
      }
    };
    //Mark: hehe done :3
    this.returnInventory = function() {
      return(this.inventory);
    };
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
        return(this.inventory.pop());
      }
      return(false);
    };
    this.compositeInventoryPush = function(item) {
      if (this.inventory.length < this.inventorySize) {
        this.inventory.push(item);
        return(true);
      }
      return(false);
    }
    this.compositeDeath = function() {
      if (this.composite.length) {
        var t = getCoordsOnPlatform(this.composite[0].x, this.composite[0].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.draw = function(x, y) {
      if (this.composite.length == 0) {
        var t = accessPoint(this.x + 1, this.y);
        if (this.direction == "up") {
          t = accessPoint(this.x, this.y - 1);
        } else if (this.direction == "down") {
          t = accessPoint(this.x, this.y + 1);
        } else if (this.direction == "left") {
          t = accessPoint(this.x - 1, this.y);
        }
        if (t) {
          if (t.type == "polluter input") {
            this.composite.push(t);
          }
        }
      }

      var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }

      var g = ctx.createLinearGradient((x + 12.5 + Math.cos(a) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5) * sf, (x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      g.addColorStop(0, "rgb(150, 0, 0)");
      g.addColorStop(0.75, "rgb(50, 0, 0)");
      g.addColorStop(1, "rgb(50, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * -0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * -0.5) * 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(75, 0, 0)";
      ctx.lineWidth = 2.5 * sf;
      var val = Math.sqrt(2) * 0.94;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(170, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(100, 0, 0)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(20, 60, 60)";
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
    }
	
	this.hasSot = true;
	this.sot = function() {
		this.routeLimit = 4;
	};
	
    this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      for (var gong = 0; gong < this.currentRouting.length; gong ++) {
		this.routeLimit --;
        var c = this.currentRouting[gong];
		//inp is the piece that is getting the item
        var inp = accessPoint(c.input.x, c.input.y);
		//out is the piece that is giving the item
        var out = accessPoint(c.out.x, c.out.y);
		var item = 0;
		if (out) {
			if (out.hasCompositeInventory) {
				item = out.compositeSiphon();
			} else if (out.inventory) {
				if (out.inventory.length) {
					item = out.inventory.pop();
				}
			}
		}
		console.log(item);
		if (item && inp) {
		  if (inp.inventory) {
          	if (inp.inventory.length < inp.inventorySize) {
          	  inp.pushItem(item);
          	}
		  }
        }
      }
      if (this.routeLimit == 0) {
	  	this.hasDoneEot = true;
	  }
	  this.currentRouting = [];
    };
    this.eotDraw = function(x, y) {

    };
  } else if (this.type == "p1 base expansion") {
    this.isComposite = true;
    this.isBase = true;
    this.hasCompositeHealth = true;
    this.composite = [];
    this.baseStorage = 0;
    this.baseInfo = 0;
    this.hasCompositeInventory = true;
    this.inventory = [];
    this.inventorySize = 2;
	  this.isMovable = false;
	  
	  this.damageModifiers.push({type: "shell", set: true, amount: 2});
	
	this.isPointer = true;
	this.pointer = 0;
	  
    this.compositeTakeDamage = function(dmg) {
      this.pointer.health -= dmg;
		if (this.pointer.health <= 0) {
			this.pointer.die();
		}
    };

    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.compositeInventoryPush = function(input) {
      if (this.pointer) {
	  	return(this.pointer.compositeInventoryPush(input));
	  }
	  return false;
    };
	
    this.returnInventory = function() {
      if (this.pointer) {
	  	return(this.pointer.inventory);
	  }
	  return false;
    };
	
    this.compositeSiphon = function() {
     	if (this.pointer) {
			return(this.pointer.compositeSiphon());
		}
		return false;
    };

    this.draw = function(x, y) {
      if (this.baseInfo == 0) {
        var t = accessPoint(this.variant.info.x, this.variant.info.y);
        if (t) {
          if (t.type == "p1 base") {
            this.baseInfo = t;
            this.composite.push(t);
			this.pointer = t;
			console.log("found it om y gawad")
          }
        }
      }
      if (this.baseStorage == 0) {
        var t = accessPoint(this.variant.storage.x, this.variant.storage.y);
        if (t) {
          if (t.type == "p1 base storage") {
            this.baseStorage = t;
            this.composite.push(t);
          }
        }
      }
      if (this.composite.length < 5) {
        var l = [accessPoint(this.x - 1, this.y), accessPoint(this.x - 1, this.y + 1), accessPoint(this.x, this.y + 1)];
        if (this.direction == "up") {
          var l = [accessPoint(this.x + 1, this.y), accessPoint(this.x + 1, this.y + 1), accessPoint(this.x, this.y + 1)];
        } else if (this.direction == "down") {
          var l = [accessPoint(this.x - 1, this.y), accessPoint(this.x - 1, this.y - 1), accessPoint(this.x, this.y - 1)];
        } else if (this.direction == "left") {
          var l = [accessPoint(this.x + 1, this.y), accessPoint(this.x + 1, this.y - 1), accessPoint(this.x, this.y - 1)];
        }
        for(var gong = 0; gong < l.length; gong ++) {
		if (l[gong]) {
          if (l[gong].isBase) {
            this.composite.push(l[gong]);
          }
		}
        }
        var possible = [{x: 1, y: 0}, {x: 1, y: 1}, {x: 0, y: 1}, {x: -1, y: 1}, {x: -1, y: 0}, {x: -1, y: -1}, {x: 0, y: -1}, {x: 1, y: -1}];
        for(var gong = 0; gong < possible.length; gong ++) {
          var t = accessPoint(this.x + possible[gong].x, this.y + possible[gong].y, this.level);
          if (t) {
            if (t.isBase) {
              this.composite.push(t);
            }
          }
        }
        console.log("still looking...")
      }
      ctx.fillStyle = "rgb(200, 30, 50)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.fillStyle = "rgb(160, 23, 35)";
      if (this.direction == "up") {
        ctx.fillRect((x + 8) * sf, (y + 8) * sf, 17 * sf, 17 * sf);
      } else if (this.direction == "down") {
        ctx.fillRect(x * sf, y * sf, 17 * sf, 17 * sf);
      } else if (this.direction == "left") {
        ctx.fillRect((x + 8) * sf, y * sf, 17 * sf, 17 * sf);
      } else {
        ctx.fillRect(x * sf, (y + 8) * sf, 17 * sf, 17 * sf);
      }

      ctx.fillStyle = "rgb(100, 10, 0)";
      var a = accessPoint(this.x, this.y - 1, this.level)
      if (a) {
        var a1 = !a.isBase;
        if (!a.isBase) { 
          ctx.fillRect(x * sf, y * sf, 25 * sf, 2 * sf);
        }
      } else {
        ctx.fillRect(x * sf, y * sf, 25 * sf, 2 * sf);
      }
      var b = accessPoint(this.x, this.y + 1, this.level)
      if (b) {
        var b1 = !b.isBase;
        if (!b.isBase) { 
          ctx.fillRect(x * sf, (y + 23) * sf, 25 * sf, 2 * sf);
        }
      } else {
        ctx.fillRect(x * sf, (y + 23) * sf, 25 * sf, 2 * sf);
      }
      var c = accessPoint(this.x - 1, this.y, this.level)
      if (c) {
        var c1 = !c.isBase;
        if (!c.isBase) { 
          ctx.fillRect(x * sf, y * sf, 2 * sf, 25 * sf);
        }
      } else {
        ctx.fillRect(x * sf, y * sf, 2 * sf, 25 * sf);
      }
      var d = accessPoint(this.x + 1, this.y, this.level)
      if (d) {
        var d1 = !d.isBase;
        if (!d.isBase) { 
          ctx.fillRect((x + 23) * sf, y * sf, 2 * sf, 25 * sf);
        }
      } else {
        ctx.fillRect((x + 23) * sf, y * sf, 2 * sf, 25 * sf);
      }
      //diagonal
      var o = accessPoint(this.x - 1, this.y - 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && a1 && c1) {
        ctx.fillRect(x * sf, y * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x + 1, this.y - 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && a1 && d1) {
        ctx.fillRect((x + 22) * sf, y * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x + 1, this.y + 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && b1 && d1) {
        ctx.fillRect((x + 22) * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x - 1, this.y + 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && b1 && c1) {
        ctx.fillRect(x * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
    }
  } else if (this.type == "p2 base expansion") {
    this.isComposite = true;
    this.isBase = true;
    this.hasCompositeHealth = true;
    this.composite = [];
    this.baseStorage = 0;
    this.baseInfo = 0;
    this.hasCompositeInventory = true;
    this.inventory = [];
    this.inventorySize = 2;
	  this.isMovable = false;
	  
	  this.damageModifiers.push({type: "shell", set: true, amount: 2});


    this.isPointer = true;
	this.pointer = 0;
	  
    this.compositeTakeDamage = function(dmg) {
      this.pointer.health -= dmg;
		if (this.pointer.health <= 0) {
			this.pointer.die();
		}
    };

    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.compositeInventoryPush = function(input) {
      if (this.pointer) {
	  	return(this.pointer.compositeInventoryPush(input));
	  }
	  return false;
    };
	
    this.returnInventory = function() {
      if (this.pointer) {
	  	return(this.pointer.inventory);
	  }
	  return false;
    };
	
    this.compositeSiphon = function() {
     	if (this.pointer) {
			return(this.pointer.compositeSiphon());
		}
		return false;
    };

    this.draw = function(x, y) {
      if (this.baseInfo == 0) {
        var t = accessPoint(this.variant.info.x, this.variant.info.y);
        if (t) {
          if (t.type == "p2 base") {
            this.baseInfo = t;
			this.pointer = t;
            this.composite.push(t);
          }
        }
      }
      if (this.baseStorage == 0) {
        var t = accessPoint(this.variant.storage.x, this.variant.storage.y);
        if (t) {
          if (t.type == "p2 base storage") {
            this.baseStorage = t;
            this.composite.push(t);
			  console.log("somethings going right")
          }
        }
      }
      if (this.composite.length == 0) {
        var l = [accessPoint(this.x - 1, this.y), accessPoint(this.x - 1, this.y + 1), accessPoint(this.x, this.y + 1)];
        if (this.direction == "up") {
          var l = [accessPoint(this.x + 1, this.y), accessPoint(this.x + 1, this.y + 1), accessPoint(this.x, this.y + 1)];
        } else if (this.direction == "down") {
          var l = [accessPoint(this.x - 1, this.y), accessPoint(this.x - 1, this.y - 1), accessPoint(this.x, this.y - 1)];
        } else if (this.direction == "left") {
          var l = [accessPoint(this.x + 1, this.y), accessPoint(this.x + 1, this.y - 1), accessPoint(this.x, this.y - 1)];
        }
        for(var gong = 0; gong < l.length; gong ++) {
          if (l[gong].isBase) {
            this.composite.push(l[gong]);
          }
        }

      }
      ctx.fillStyle = "rgb(60, 130, 190)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.fillStyle = "rgb(40, 95, 155)";
      if (this.direction == "up") {
        ctx.fillRect((x + 8) * sf, (y + 8) * sf, 17 * sf, 17 * sf);
      } else if (this.direction == "down") {
        ctx.fillRect(x * sf, y * sf, 17 * sf, 17 * sf);
      } else if (this.direction == "left") {
        ctx.fillRect((x + 8) * sf, y * sf, 17 * sf, 17 * sf);
      } else {
        ctx.fillRect(x * sf, (y + 8) * sf, 17 * sf, 17 * sf);
      }

      ctx.fillStyle = "rgb(30, 65, 95)";
      var a = accessPoint(this.x, this.y - 1, this.level)
      if (a) {
        var a1 = !a.isBase;
        if (!a.isBase) { 
          ctx.fillRect(x * sf, y * sf, 25 * sf, 2 * sf);
        }
      } else {
        ctx.fillRect(x * sf, y * sf, 25 * sf, 2 * sf);
      }
      var b = accessPoint(this.x, this.y + 1, this.level)
      if (b) {
        var b1 = !b.isBase;
        if (!b.isBase) { 
          ctx.fillRect(x * sf, (y + 23) * sf, 25 * sf, 2 * sf);
        }
      } else {
        ctx.fillRect(x * sf, (y + 23) * sf, 25 * sf, 2 * sf);
      }
      var c = accessPoint(this.x - 1, this.y, this.level)
      if (c) {
        var c1 = !c.isBase;
        if (!c.isBase) { 
          ctx.fillRect(x * sf, y * sf, 2 * sf, 25 * sf);
        }
      } else {
        ctx.fillRect(x * sf, y * sf, 2 * sf, 25 * sf);
      }
      var d = accessPoint(this.x + 1, this.y, this.level)
      if (d) {
        var d1 = !d.isBase;
        if (!d.isBase) { 
          ctx.fillRect((x + 23) * sf, y * sf, 2 * sf, 25 * sf);
        }
      } else {
        ctx.fillRect((x + 23) * sf, y * sf, 2 * sf, 25 * sf);
      }
      //diagonal
      var o = accessPoint(this.x - 1, this.y - 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && a1 && c1) {
        ctx.fillRect(x * sf, y * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x + 1, this.y - 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && a1 && d1) {
        ctx.fillRect((x + 22) * sf, y * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x + 1, this.y + 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && b1 && d1) {
        ctx.fillRect((x + 22) * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
      var o = accessPoint(this.x - 1, this.y + 1, this.level);
      var t = false;
      if (o) {
        if (o.isBase) {
          t = true;
        }
      }
      if (!t && b1 && c1) {
        ctx.fillRect(x * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
    }
  } else if (this.type == "perfect main") {
  	  this.health = 5;
	  this.inventory = [];
	  this.inventorySize = 6;
	  this.isComposite = true;
	  this.composite = [];
	  this.hasCompositeHealth = true;
	  this.hasCompositeInventory = true;
	  
	  this.hasRouting = true;
      this.currentRouting = [];
	  if (this.direction == "up" || this.direction == "down") {
	  	this.origins = [{x: this.x, y: this.y}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 2, y: this.y}, {x: this.x + 2, y: this.y}];
        this.targets = [{x: this.x, y: this.y}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 2, y: this.y}, {x: this.x + 2, y: this.y},
		{x: this.x - 2, y: this.y - 1}, {x: this.x - 2, y: this.y + 1}, {x: this.x + 2, y: this.y - 1}, {x: this.x + 2, y: this.y + 1}];
	  } else {
	  	this.origins = [{x: this.x, y: this.y}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 2}, {x: this.x, y: this.y + 2}];
        this.targets = [{x: this.x, y: this.y}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 2}, {x: this.x, y: this.y + 2},
		{x: this.x - 1, y: this.y - 2}, {x: this.x + 1, y: this.y - 2}, {x: this.x - 1, y: this.y + 2}, {x: this.x + 1, y: this.y + 2}];
	  }
	  this.routeLimit = 6;
	  
	  this.movementUpdate = function() {
		  if (this.direction == "up" || this.direction == "down") {
		  	this.origins = [{x: this.x, y: this.y}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 2, y: this.y}, {x: this.x + 2, y: this.y}];
	        this.targets = [{x: this.x, y: this.y}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y + 1}, {x: this.x - 2, y: this.y}, {x: this.x + 2, y: this.y},
			{x: this.x - 2, y: this.y - 1}, {x: this.x - 2, y: this.y + 1}, {x: this.x + 2, y: this.y - 1}, {x: this.x + 2, y: this.y + 1}];
		  } else {
		  	this.origins = [{x: this.x, y: this.y}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 2}, {x: this.x, y: this.y + 2}];
	        this.targets = [{x: this.x, y: this.y}, {x: this.x - 1, y: this.y}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 2}, {x: this.x, y: this.y + 2},
			{x: this.x - 1, y: this.y - 2}, {x: this.x + 1, y: this.y - 2}, {x: this.x - 1, y: this.y + 2}, {x: this.x + 1, y: this.y + 2}];
		  }
	  }
	  
	  this.compositeTakeDamage = function(dmg) {
        this.health -= dmg;
        if (this.health <= 0) {
      	  this.compositeDeath();
        }
  	  };
	  
      this.returnInventory = function() {
        return(this.inventory);
      };
	  
    this.compositeSiphon = function() {
      if (this.inventory.length > 0) {
	  	return(this.inventory.pop());
	  }
      return(false);
    };
	
    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };
	
    this.compositeInventoryPush = function(input) {
      if (this.inventory.length < this.inventorySize) {
	  	this.inventory.push(input);
		return(true);
	  }
      return(false);
    };
	  
	  this.draw = function(x, y) {
		  x += 12.5;
		  y += 12.5;
		  var a = 0;
		  if (this.direction == "up") {
		  	a = Math.PI * -0.5;
		  } else if (this.direction == "down") {
		  	a = Math.PI * 0.5;
		  } else if (this.direction == "left") {
		  	a = Math.PI;
		  }
		  ctx.fillStyle = "rgb(14, 123, 22)";
		  ctx.lineWidth = 1.5 * sf;
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 1.5) * 12.5) * sf);
		  ctx.fill();
		  
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.fill();
		  
		  //outline:
		  
		  ctx.lineWidth = 1.25 * sf;
		  ctx.strokeStyle = "rgb(0, 0, 40)";
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.stroke();
		  
	  	  ctx.fillStyle = "rgb(40, 33, 152)";
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 5.6) * sf, (y + Math.sin(a) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + Math.sin(a + Math.PI * 0.5) * 8) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 5.6) * sf, (y + Math.sin(a + Math.PI) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 8) * sf, (y + Math.sin(a + Math.PI * 1.5) * 8) * sf);
		  ctx.fill();
	  };
	  
	  this.hasSot = true;
		this.sot = function() {
			this.routeLimit = 4;
		};
	  
	  this.hasEot = true;
    this.hasDoneEot = false;
    this.eot = function() {
      for (var gong = 0; gong < this.currentRouting.length; gong ++) {
		this.routeLimit --;
        var c = this.currentRouting[gong];
		//inp is the piece that is getting the item
        var inp = accessPoint(c.input.x, c.input.y);
		//out is the piece that is giving the item
        var out = accessPoint(c.out.x, c.out.y);
		var item = 0;
		if (out) {
			if (out.hasCompositeInventory) {
				
				item = out.compositeSiphon();
			} else if (out.inventory) {
				if (out.inventory.length) {
					item = out.inventory.pop();
				}
			}
		}
		console.log(item);
		if (item && inp) {
		  if (inp.inventory) {
          	if (inp.inventory.length < inp.inventorySize) {
          	  inp.pushItem(item);
          	}
		  }
        }
      }
      if (this.routeLimit == 0) {
	  	this.hasDoneEot = true;
	  }
	  this.currentRouting = [];
    };
    this.eotDraw = function(x, y) {
		
    };
  } else if (this.type == "perfect pointer") {
  	  this.isPointer = true;
	  this.pointer = 0;
	  
	  this.inventory = [];
	  this.inventorySize = 2;
	  
	  this.isComposite = true;
	  this.composite = [];
	  
	  this.hasCompositeInventory = true;
	  this.hasCompositeHealth = true;
	  
	  
	  this.compositeTakeDamage = function(dmg) {
      	this.pointer.health -= dmg;
		  if (this.pointer.health <= 0) {
		  	this.pointer.die();
		  }
      };

    this.compositeDeath = function() {
      for(var gong = 0; gong < this.composite.length; gong ++) {
        var t = getCoordsOnPlatform(this.composite[gong].x, this.composite[gong].y);
        t.platform.grid[t.x - 1][t.y - 1] = 0;
      }
      var t = getCoordsOnPlatform(this.x, this.y);
      t.platform.grid[t.x - 1][t.y - 1] = 0;
    };

    this.compositeInventoryPush = function(input) {
      if (this.pointer) {
	  	return(this.pointer.compositeInventoryPush(input));
	  }
	  return false;
    };
	
    this.returnInventory = function() {
      if (this.pointer) {
	  	return(this.pointer.inventory);
	  }
	  return false;
    };
	
    this.compositeSiphon = function() {
     	if (this.pointer) {
			return(this.pointer.compositeSiphon());
		}
		return false;
    };
	  
	  this.draw = function() {
	  	if (this.pointer == 0) {
			if (this.direction == "up") {
				var t = accessPoint(this.x, this.y - 1);
			} else if (this.direction == "down") {
				var t = accessPoint(this.x, this.y + 1);
			} else if (this.direction == "left") {
				var t = accessPoint(this.x - 1, this.y);
			} else {
				var t = accessPoint(this.x + 1, this.y);
			}
			
			if (t) {
				if (t.type == "perfect main") {
					this.pointer = t;
					t.composite.push(this);
					this.composite.push(t);
				}
			}
		}
		
		if (this.composite.length < 2) {
			if (this.direction == "up") {
				var t = accessPoint(this.x, this.y - 2);
			} else if (this.direction == "down") {
				var t = accessPoint(this.x, this.y + 2);
			} else if (this.direction == "left") {
				var t = accessPoint(this.x - 2, this.y);
			} else {
				var t = accessPoint(this.x + 2, this.y);
			}
			
			if (t) {
				if (t.type == "perfect pointer") {
					this.composite.push(t);
				}
			}
		}
	  }
	} else if (this.type == "force converter") {
		this.health = 1;
		this.inventory = [];
		this.inventorySize = 4;
		
		this.canAutoOut = true;
		this.isAutoOut = false;
		this.autoOutConfig = "right";
		
		this.energy = 0;
		this.hasAction = true;
		
		this.isActive = true;
		this.turnsUntilActive = 0;
		
		this.hasDamageModifier = true;
		this.modifyDamage = function(dmg) {
			return(dmg);
		};
		
		var originalPos = {x: this.x, y: this.y};
		
		this.hasMovementUpdate = true;
		this.movementUpdate = function() {
			if (this.direction == "up") {
				var t1 = accessPoint(originalPos.x, originalPos.y - 1);
				var t2 = accessPoint(originalPos.x, originalPos.y + 1);
			} else if (this.direction == "down") {
				var t1 = accessPoint(originalPos.x, originalPos.y - 1);
				var t2 = accessPoint(originalPos.x, thoriginalPosis.y + 1);
			} else if (this.direction == "left") {
				var t1 = accessPoint(originalPos.x - 1, originalPos.y);
				var t2 = accessPoint(originalPos.x + 1, originalPos.y);
			} else {
				var t1 = accessPoint(originalPos.x - 1, originalPos.y);
				var t2 = accessPoint(originalPos.x + 1, originalPos.y);
			}
			
			if (t1) {
				if (t1.hasDamageModifier) {
					t1.hasDamageModifier = false;
					t1.relevantConverter = 0;
				}
			}
			
			if (t2) {
				if (t2.hasDamageModifier) {
					t2.hasDamageModifier = false;
					t2.relevantConverter = 0;
				}
			}
			
			originalPos = {x: this.x, y: this.y};
		};
		
		this.hasSpecialRot = true;
	    this.specialRot = function() {
			var o1, o2;
			if (this.rotation == "up" || this.rotation == "down") {
		 		o1 = accessPoint(this.x + 1, this.y);
				o2 = accessPoint(this.x - 1, this.y);
			} else {
				o1 = accessPoint(this.x, this.y + 1);
				o2 = accessPoint(this.x, this.y - 1);
			}
			
			if (o1) {
				o1.hasDamageModifier = false;
			}
			if (o2) {
				o2.hasDamageModifier = false;
			}
	    };
		
		
		
		this.exploding = false;
		this.die = function() {
			console.log("force converter dying")
			if (!this.exploding && this.isActive) {
				this.exploding = true;
				
				var energy = 0;
				for(var gilb = 0; gilb < this.inventory.length; gilb ++) {
					if (this.inventory[gilb] == "energy") {
						energy ++;
					}
				}
				
				console.log(energy);
				
				if (this.direction == "up") {
					var t1 = accessPoint(this.x, this.y - 1);
					var t2 = accessPoint(this.x, this.y + 1);
				} else if (this.direction == "down") {
					var t1 = accessPoint(this.x, this.y - 1);
					var t2 = accessPoint(this.x, this.y + 1);
				} else if (this.direction == "left") {
					var t1 = accessPoint(this.x - 1, this.y);
					var t2 = accessPoint(this.x + 1, this.y);
				} else {
					var t1 = accessPoint(this.x - 1, this.y);
					var t2 = accessPoint(this.x + 1, this.y);
				}
				
				if (t1) {
					if (t1.hasDamageModifier) {
						t1.hasDamageModifier = false;
						t1.relevantConverter = 0;
					}
				}
				
				if (t2) {
					if (t2.hasDamageModifier) {
						t2.hasDamageModifier = false;
						t2.relevantConverter = 0;
					}
				}
				
				var surroundings = [[this.x - 1, this.y - 1], [this.x, this.y - 1], [this.x + 1, this.y - 1], [this.x + 1, this.y], [this.x + 1, this.y + 1], [this.x, this.y + 1], [this.x - 1, this.y + 1], [this.x - 1, this.y]];
				
				for(var gilb = 0; gilb < surroundings.length; gilb ++) {
					var t = accessPoint(surroundings[gilb][0], surroundings[gilb][1], this.level);
					if (t) {
						t.takeDamage(energy, "explosion", this.player);
						console.log("hit!");
					}
				}
				
				var a = 0;
				for(var gilb = 0; gilb < 20; gilb ++) {
					var color = "rgba(" + (200 + ran(60)) + ", " + (200 + ran(60)) + ", " + (ran(20)) + ", " + (0.6 + rand(0.4)) + ")";
					var velocity = {mx: Math.cos(a) * (3 + rand(1.5)), my: Math.sin(a) * (3 + rand(1.5))};
					var p = new particle(this.x * 25 - 12.5, this.y * 25 - 12.5, 6 + rand(10), 18, {shape: "circle", color: color, velocity: velocity, end: "shrink"});
					particles.push(p);
					a += Math.PI / 10;
				}
				
				var a = Math.PI / 20;
				for(var gilb = 0; gilb < 20; gilb ++) {
					var color = "rgba(" + (200 + ran(60)) + ", " + (200 + ran(60)) + ", " + (ran(20)) + ", " + (0.6 + rand(0.4)) + ")";
					var velocity = {mx: Math.cos(a) * (2 + rand(1)), my: Math.sin(a) * (2 + rand(1))};
					var p = new particle(this.x * 25 - 12.5, this.y * 25 - 12.5, 16 + rand(10), 36, {shape: "circle", color: color, velocity: velocity, end: "shrink"});
					particles.push(p);
					a += Math.PI / 10;
				}
				
				var a = Math.PI / 14;
				for(var gilb = 0; gilb < 9; gilb ++) {
					var color = "rgba(" + (200 + ran(60)) + ", " + (200 + ran(60)) + ", " + (ran(20)) + ", " + (0.6 + rand(0.4)) + ")";
					var velocity = {mx: Math.cos(a) * (3 + rand(1.5)), my: Math.sin(a) * (3 + rand(1.5))};
					var p = new particle(this.x * 25 - 12.5, this.y * 25 - 12.5, 26 + rand(16), 36, {shape: "circle", color: color, velocity: velocity, end: "shrink"});
					particles.push(p);
					a += Math.PI / 4.5;
				}
			}
			var t = getCoordsOnPlatform(this.x, this.y);
	      	t.platform.grid[t.x - 1][t.y - 1] = 0;
		};
		
		this.takeDamage = function(dmg) {
			for(var ho = 0; ho < dmg; ho++) {
				console.log("yeouch!");
				if (this.inventory.length < this.inventorySize) {
					this.inventory.push("energy");
				} else {
					this.die();
				}
			}
		}
		
		this.draw = function(x, y) {
			x += 12.5;
			y += 12.5;
			
			var a = 0;
			if (this.direction == "up") {
				a = Math.PI * -0.5;
				var t1 = accessPoint(this.x, this.y - 1);
				var t2 = accessPoint(this.x, this.y + 1);
			} else if (this.direction == "down") {
				a = Math.PI * 0.5;
				var t1 = accessPoint(this.x, this.y - 1);
				var t2 = accessPoint(this.x, this.y + 1);
			} else if (this.direction == "left") {
				a = Math.PI;
				var t1 = accessPoint(this.x - 1, this.y);
				var t2 = accessPoint(this.x + 1, this.y);
			} else {
				var t1 = accessPoint(this.x - 1, this.y);
				var t2 = accessPoint(this.x + 1, this.y);
			}
			
			if (this.isActive) {
				if (t1) {
					if (!t1.isBase && !t1.hasDamageModifier) {
						t1.hasDamageModifier = true;
						t1.relevantConverter = this;
						t1.modifyDamage = function(dmg) {
							for(var ag = 0; ag < dmg; dmg --) {
								console.log("yeowch from " + this.type);
								if (this.relevantConverter.inventory.length < this.relevantConverter.inventorySize) {
									this.relevantConverter.inventory.push("energy");
								} else {
									this.relevantConverter.die();
									break;
								}
							}
							return(dmg);
						}
					}
				}
				
				if (t2) {
					if (!t2.isBase && !t2.hasDamageModifier) {
						t2.hasDamageModifier = true;
						t2.relevantConverter = this;
						t2.modifyDamage = function(dmg) {
							for(var ag = 0; ag < dmg; dmg --) {
								console.log("yeowch from " + this.type);
								if (this.relevantConverter.inventory.length < this.relevantConverter.inventorySize) {
									this.relevantConverter.inventory.push("energy");
								} else {
									this.relevantConverter.die();
									break;
								}
							}
							return(dmg);
						}
					}
				}
			}
			
			var pes = [
				{x: -2.5, y: -2.5}, {x: -7.5, y: -5.5}, {x: -7.5, y: -9}, {x: -5, y: -12.5}, {x: -7.5, y: -12.5}, {x: -10, y: -10}, {x: -10, y: -5}, {x: -5, y: 0},
				{x: -10, y: 5}, {x: -10, y: 10}, {x: -7.5, y: 12.5}, {x: -5, y: 12.5}, {x: -7.5, y: 9}, {x: -7.5, y: 5.5}, {x: -2.5, y: 2.5},
				{x: 2.5, y: 2.5}, {x: 7.5, y: 5.5}, {x: 7.5, y: 9}, {x: 5, y: 12.5}, {x: 7.5, y: 12.5}, {x: 10, y: 10}, {x: 10, y: 5}, {x: 5, y: 0},
				{x: 10, y: -5}, {x: 10, y: -10}, {x: 7.5, y: -12.5}, {x: 5, y: -12.5}, {x: 7.5, y: -9}, {x: 7.5, y: -5.5}, {x: 2.5, y: -2.5}];
			
			if (this.isActive) {
				ctx.fillStyle = "rgb(50, 100, 200)";
			} else {
				ctx.fillStyle = "rgb(25, 50, 100)";
			}
			ctx.beginPath();
			for(var g = 0; g < pes.length; g++) {
				if (g == 0) {
					ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
				} else {
					ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
				}
				//ctx.arc((x + pes[g].x) * sf, (y + pes[g].y) * sf, 1 * sf, 0, Math.PI * 2, false);
			}
			ctx.fill();
			
			var sout = 12;
			var sin = 3.5 * Math.sqrt(2);
			
			if (this.isActive) {
				ctx.fillStyle = "rgb(170, 150, 40)";
			} else {
				ctx.fillStyle = "rgb(85, 75, 20)";
			}
			ctx.beginPath();
			for(var g = 0; g < 8; g ++) {
				var d = 0;
				if (g % 2 == 0) {
					d = sout;
				} else {
					d = sin;
				}
				if (g == 0) {
					ctx.moveTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
				} else {
					ctx.lineTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
				}
			}
			ctx.fill();
			
			var sideoff = -9;
			var long = 8;
			var short = 2.5;
			ctx.fillStyle = "rgb(20, 60, 60)";
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
			ctx.fill();
			
			sideoff = 9;
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
			ctx.fill();
			
			ctx.fillStyle = "rgb(10, 30, 30)";
			sideoff = 0;
			long = 10;
			short = 3.5;
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
			ctx.fill();
		}
		
		this.hasEot = true;
		this.eot = function() {
			if (this.isAutoOut && this.inventory.length) {
				if (this.autoOutConfig == "up") {
					var t = accessPoint(this.x, this.y - 1);
				} else if (this.autoOutConfig == "down") {
					var t = accessPoint(this.x, this.y + 1);
				} else if (this.autoOutConfig == "left") {
					var t = accessPoint(this.x - 1, this.y);
				} else {
					var t = accessPoint(this.x + 1, this.y);
				}
				if (t) {
					if (t.inventory) {
						var item = this.inventory.pop();
						if (!t.pushItem(item)) {
							this.inventory.push(item);
						}
					}
				}
			}
			var eremaining = 2;
			for(var g = 0; g < this.inventory.length; g++) {
				if (this.inventory[g] == "energy" && eremaining > 0) {
					this.inventory.splice(g, 1);
					eremaining --;
					g --;
					this.energy ++;
				}
			}
		};
		
		this.eotDraw = function() {
			
		};
		
		this.hasSot = true;
		this.sot = function() {
			if (!this.active && activePlayer == this.player) {
				this.turnsUntilActive --;
				if (this.turnsUntilActive <= 0) {
					this.isActive = true;
				}
			}
		}
		
		this.action = function() {
			if (this.energy >= 2 && this.isActive) {
				this.energy -= 2;
				this.isActive = false;
				this.turnsUntilActive = 2;
				
				if (this.direction == "up") {
					var t1 = accessPoint(this.x, this.y - 1);
					var t2 = accessPoint(this.x, this.y + 1);
				} else if (this.direction == "down") {
					var t1 = accessPoint(this.x, this.y - 1);
					var t2 = accessPoint(this.x, this.y + 1);
				} else if (this.direction == "left") {
					var t1 = accessPoint(this.x - 1, this.y);
					var t2 = accessPoint(this.x + 1, this.y);
				} else {
					var t1 = accessPoint(this.x - 1, this.y);
					var t2 = accessPoint(this.x + 1, this.y);
				}
				
				if (t1) {
					if (t1.hasDamageModifier) {
						t1.hasDamageModifier = false;
						t1.relevantConverter = 0;
					}
				}
				
				if (t2) {
					if (t2.hasDamageModifier) {
						t2.hasDamageModifier = false;
						t2.relevantConverter = 0;
					}
				}
			} else if (!this.isActive) {
				this.isActive = true;
			}
		};
		
		this.actionAngle = 0;
		this.actionDraw = function(t, x, y) {
			if (t == 1) {
				actionAngle = 0;
			}
			
			this.actionAngle += 0.9;
			
			for(var gilb = 0; gilb < 3; gilb ++) {
				particles.push(new particle(x + 12.5, y + 12.5, 10, 16, {shape: "circle", color: "rgba(255, 200, 0, " + (0.8 * (1 - (t / 60))) + ")", velocity: {mx: Math.cos(this.actionAngle) * 3, my: Math.sin(this.actionAngle) * 3}, end: "shrink"}));
				this.actionAngle += Math.PI * (2 / 3);
			}
			if (t > 60) {
				this.isActivating = false;
			}
		}
		
		
	} else if (this.type == "jailbreak focus") {
		this.isComposite = true;
		this.composite = [];
		
		this.hasCompositeHealth = false;
		this.health = 4;
		
		this.hasCompositeInventory = false;
		this.inventory = [];
		this.inventorySize = 1;
		
		this.globalActions = 1;
		
		this.compositeDeath = function() {
			var t = getCoordsOnPlatform(this.x, this.y);
			t.platform.grid[t.x - 1][t.y - 1] = 0;
		};
		
		this.draw = function(x, y) {
			x += 12.5;
			y += 12.5;
			
			if (this.composite.length < 2) {
				var a = 0;
				var t1 = accessPoint(this.x - 1, this.y);
				var t2 = accessPoint(this.x - 1, this.y - 1);
				if (this.direction == "up") {
					a = Math.PI * -0.5;
					t1 = accessPoint(this.x, this.y + 1);
					t2 = accessPoint(this.x - 1, this.y + 1);
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
					t1 = accessPoint(this.x, this.y - 1);
					t2 = accessPoint(this.x + 1, this.y - 1);
				} else if (this.direction == "left") {
					a = Math.PI;
					t1 = accessPoint(this.x + 1, this.y);
					t2 = accessPoint(this.x + 1, this.y + 1);
				}
				
				if (t1) {
					if (t1.type == "jailbreak body") {
						this.composite.push(t1);
					}
				}
				if (t2) {
					if (t2.type == "jailbreak generator") {
						this.composite.push(t2);
					}
				}
			} else {
				var a = 0;
				if (this.direction == "up") {
					a = Math.PI * -0.5;
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
				} else if (this.direction == "left") {
					a = Math.PI;
				}
			}
			
			var colors = ["rgb(180, 180, 180)", "rgb(255, 30, 20)", "rgb(200, 10, 50)", "rgb(150, 0, 60)", "rgb(220, 30, 10)", "rgb(255, 80, 50)", "rgb(185, 15, 30)"];
			var shapes = [
				[{x: 4, y: 10}, {x: 5, y: 12.5}, {x: -5, y: 12.5}, {x: -4, y: 10}],
				[{x: 0, y: -11.5}, {x: -10, y: 0}, {x: -4, y: -1}, {x: 0, y: -3.5}],
				[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: -1}, {x: 0, y: -3.5}],
				[{x: 4, y: -1}, {x: 10, y: 0}, {x: 4, y: 10}, {x: 0, y: 5}],
				[{x: -4, y: -1}, {x: -10, y: 0}, {x: -4, y: 10}, {x: 0, y: 5}],
				[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}],
				[{x: 0, y: 5}, {x: 4, y: 10}, {x: -4, y: 10}]];
			
			var outlines = [[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: 10}, {x: -4, y: 10}, {x: -10, y: 0}, {x: 0, y: -11.5}, {x: 10, y: 0}],
				[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}, {x: 0, y: -3.5}, {x: 4, y: -1}],
				[{x: 0, y: -11.5}, {x: 0, y: -3.5}],
				[{x: 4, y: -1}, {x: 10, y: 0}],
				[{x: 0, y: 5}, {x: 4, y: 10}],
				[{x: 0, y: 5}, {x: -4, y: 10}],
				[{x: -4, y: -1}, {x: -10, y: 0}],
				[{x: 4, y: 10}, {x: 5, y: 12.5}],
				[{x: -4, y: 10}, {x: -5, y: 12.5}]];
			
			
			for(var l = 0; l < shapes.length; l++) {
				ctx.fillStyle = colors[l];
				ctx.beginPath();
				for(var g = 0; g < shapes[l].length; g++) {
					if (g == 0) {
						ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					} else {
						ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					}
				}
				ctx.fill();
			}
			
			for(var l = 0; l < outlines.length; l++) {
				ctx.lineWidth = 1 * sf;
				ctx.strokeStyle = "rgb(100, 5, 5)";
				ctx.beginPath();
				for(var g = 0; g < outlines[l].length; g++) {
					if (g == 0) {
						ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
					} else {
						ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
					}
				}
				ctx.stroke();
			}
		};
		
		this.hasSot = true;
		this.sot = function() {
			this.globalActions = 2;
			this.hasBeenChosen = false;
			this.isRealAction = false;
		};
		
		this.hasAction = true;
		this.isRealAction = false;
		
		this.hits = 0;
		this.final1 = 0;
		this.final2 = 0;
		
		this.hasBeenChosen = false;
		
		this.action = function() {
			if (this.globalActions > 0 && !this.hasBeenChosen) {
				this.hasBeenChosen = true;
				if (!this.isRealAction) {
					this.isRealAction = true;
				}
				
				this.globalActions --;
				if (this.composite[0]) {
					this.composite[0].globalActions --;
				}
				if (this.composite[1]) {
					this.composite[1].globalActions --;
				}
				
				var xoff = 1;
				var yoff = 0;
				if (this.direction == "up") {
					xoff = 0;
					yoff = -1;
				} else if (this.direction == "down") {
					xoff = 0;
					yoff = 1;
				} else if (this.direction == "left") {
					xoff = -1;
					yoff = 0;
				}
				
				var range = 16;
				
				this.hits = 0;
				
				for(var g = 1; g < range; g++) {
					var t = accessPoint(this.x + xoff * g, this.y + yoff * g);
					if (t) {
						this.hits ++;
						if (this.hits == 1) {
							t.takeDamage(2, "laser", this.player);
							
							this.final1 = g;
						} else {
							t.takeDamage(1, "laser", this.player);
							this.takeDamage(1, "self damage", this.player);
							
							this.final2 = g;
							
							break;
						}
					}
				}
			}
		};
		
		this.actionDraw = function(t, x, y) {
			x += 12.5;
			y += 12.5;
			if (this.isRealAction) {
				if (this.hits > 0) {
					var totalTime = 45;
					var pause = 30;
					if (t < totalTime) {
						var a = 0;
						if (this.direction == "up") {
							a = Math.PI * -0.5;
						} else if (this.direction == "down") {
							a = Math.PI * 0.5;
						} else if (this.direction == "left") {
							a = Math.PI;
						}
						
						var start, end;
						if (t < (totalTime - pause) / 2) {
							start = 10;
							end = this.final1 * 25 * (t / ((totalTime - pause) / 2));
						} else if (t > (totalTime - pause) / 2 && t < totalTime / 2 + pause / 2) {
							start = 10;
							end = this.final1 * 25;
							var na = a + Math.PI * 0.75 + rand(Math.PI * 0.5);
							particles.push(new particle(x + Math.cos(a) * end, y + Math.sin(a) * end, 8 + rand(7), 10 + ran(7), {color: "rgba(200, 0, 0, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * 3, my: Math.sin(na) * 3}, end: "shrink"}));
						} else {
							start = 10 + (this.final1 * 25 - 10) * ((t - (totalTime / 2 + pause / 2)) / (totalTime / 2 - pause / 2));
							end = this.final1 * 25;
						}
						
						ctx.strokeStyle = "rgba(255, 50, 50, 0.6)";
						ctx.lineWidth = 5 * sf;
						ctx.beginPath();
						ctx.moveTo((x + Math.cos(a) * start) * sf, (y + Math.sin(a) * start) * sf);
						ctx.lineTo((x + Math.cos(a) * end) * sf, (y + Math.sin(a) * end) * sf);
						ctx.stroke();
						
						if (this.hits > 1) {
							var start, end;
							if (t < (totalTime - pause) / 2) {
								start = 10;
								end = this.final1 * 25 * (t / ((totalTime - pause) / 2));
							} else if (t > (totalTime - pause) / 2 && t < totalTime / 2 + pause / 2) {
								start = 10;
								end = this.final2 * 25;
								var na = a + Math.PI * 0.8 + rand(Math.PI * 0.4);
								particles.push(new particle(x + Math.cos(a) * end, y + Math.sin(a) * end, 6 + rand(5), 8 + ran(5), {color: "rgba(80, 250, 120, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * 3, my: Math.sin(na) * 3}, end: "shrink"}));
							} else {
								start = 10 + (this.final2 * 25 - 10) * ((t - (totalTime / 2 + pause / 2)) / (totalTime / 2 - pause / 2));
								end = this.final2 * 25;
							}
							
							ctx.strokeStyle = "rgba(80, 250, 120, 0.5)";
							ctx.lineWidth = 2 * sf;
							ctx.beginPath();
							ctx.moveTo((x + Math.cos(a) * start) * sf, (y + Math.sin(a) * start) * sf);
							ctx.lineTo((x + Math.cos(a) * end) * sf, (y + Math.sin(a) * end) * sf);
							ctx.stroke();
						}
					}
				}
			}
		}
		
		
		
	} else if (this.type == "jailbreak body") {
		this.isComposite = true;
		this.composite = [];
		
		this.hasCompositeHealth = false;
		this.health = 2;
		
		this.hasCompositeInventory = false;
		this.inventory = [];
		this.inventorySize = 3;
		
		this.compositeDeath = function() {
			var t = getCoordsOnPlatform(this.x, this.y);
			t.platform.grid[t.x - 1][t.y - 1] = 0;
		};
		
		this.hasRouting = true;
		this.currentRouting = [];
		this.routeLimit = 3;
		if (this.direction == "up") {
			this.origins = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 2, y: this.y - 1}, {x: this.x - 2, y: this.y}, {x: this.x - 2, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y}];
			this.targets = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y}];
		} else if (this.direction == "down") {
			this.origins = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 2, y: this.y + 1}, {x: this.x + 2, y: this.y}, {x: this.x + 2, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y}];
			this.targets = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x, y: this.y}];
		} else if (this.direction == "left") {
			this.origins = [{x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y + 2}, {x: this.x, y: this.y + 2}, {x: this.x + 1, y: this.y + 2}, {x: this.x + 1, y: this.y + 1}, {x: this.x, y: this.y}];
			this.targets = [{x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y}];
		} else {
			this.origins = [{x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y - 2}, {x: this.x, y: this.y - 2}, {x: this.x - 1, y: this.y - 2}, {x: this.x - 1, y: this.y - 1}, {x: this.x, y: this.y}];
			this.targets = [{x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x, y: this.y}];
		}
		
		this.hasMovementUpdate = true;
	    this.movementUpdate = function() {
			if (this.direction == "up") {
				this.origins = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 2, y: this.y - 1}, {x: this.x - 2, y: this.y}, {x: this.x - 2, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y}];
				this.targets = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y}];
			} else if (this.direction == "down") {
				this.origins = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 2, y: this.y + 1}, {x: this.x + 2, y: this.y}, {x: this.x + 2, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y}];
				this.targets = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x, y: this.y}];
			} else if (this.direction == "left") {
				this.origins = [{x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y + 2}, {x: this.x, y: this.y + 2}, {x: this.x + 1, y: this.y + 2}, {x: this.x + 1, y: this.y + 1}, {x: this.x, y: this.y}];
				this.targets = [{x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x, y: this.y}];
			} else {
				this.origins = [{x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y - 2}, {x: this.x, y: this.y - 2}, {x: this.x - 1, y: this.y - 2}, {x: this.x - 1, y: this.y - 1}, {x: this.x, y: this.y}];
				this.targets = [{x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x, y: this.y}];
			}
	    };
		
		
		this.globalActions = 1;
		
		this.draw = function(x, y) {
			x += 12.5;
			y += 12.5;
			if (this.composite.length < 2) {
				console.log("finding!");
				var a = 0;
				var t1 = accessPoint(this.x + 1, this.y, this.level);
				var t2 = accessPoint(this.x, this.y - 1, this.level);
				if (this.direction == "up") {
					a = Math.PI * -0.5;
					var t1 = accessPoint(this.x, this.y - 1, this.level);
					var t2 = accessPoint(this.x - 1, this.y, this.level);
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
					var t1 = accessPoint(this.x, this.y + 1, this.level);
					var t2 = accessPoint(this.x + 1, this.y, this.level);
				} else if (this.direction == "left") {
					a = Math.PI;
					var t1 = accessPoint(this.x - 1, this.y, this.level);
					var t2 = accessPoint(this.x, this.y + 1, this.level);
				}
				if (t1) {
					if (t1.type == "jailbreak focus") {
						this.composite.push(t1);
					}
				}
				
				if (t2) {
					if (t2.type == "jailbreak generator") {
						this.composite.push(t2);
					}
				}
			} else {
			  	var a = 0;
				if (this.direction == "up") {
					a = Math.PI * -0.5;
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
				} else if (this.direction == "left") {
					a = Math.PI;
				}
			}
			
			var colors = ["rgb(170, 170, 170)", "rgb(170, 25, 25)"];
			var shapes = [
				[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}, {x: -12.5, y: -5}, {x: -5, y: -5}, {x: -5, y: -12.5}],
				[{x: 1.5, y: -12.5}, {x: 1.5, y: 1.5}, {x: -12.5, y: 1.5}, {x: -12.5, y: -1.5}, {x: -1.5, y: -1.5}, {x: -1.5, y: -12.5}]];
			
			var outlines = [
				[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}],
				[{x: -5, y: -12.5}, {x: -5, y: -5}, {x: -12.5, y: -5}]];
			
			for(var l = 0; l < shapes.length; l++) {
				ctx.fillStyle = colors[l];
				ctx.beginPath();
				for(var g = 0; g < shapes[l].length; g++) {
					if (g == 0) {
						ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					} else {
						ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					}
				}
				ctx.fill();
			}
			
			for(var l = 0; l < outlines.length; l++) {
				ctx.lineWidth = 1 * sf;
				ctx.strokeStyle = "rgb(100, 5, 5)";
				ctx.beginPath();
				for(var g = 0; g < outlines[l].length; g++) {
					if (g == 0) {
						ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
					} else {
						ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
					}
				}
				ctx.stroke();
			}
			
			ctx.fillStyle = "rgb(140, 0, 40)";
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 4 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
			ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 2.5 * sf, a + Math.PI * 1.5, a + Math.PI * 0.5, true);
			ctx.fill();
			
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 4 * sf, a, a + Math.PI, true);
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 2.5 * sf, a + Math.PI, a, false);
			ctx.fill();
			
			
			ctx.strokeStyle = "rgb(90, 10, 25)";
			ctx.lineWidth = 2 * sf;
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
			ctx.stroke();
			
			ctx.strokeStyle = "rgb(200, 30, 60)";
			ctx.lineWidth = 1 * sf;
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
			ctx.stroke();
			
			
			ctx.strokeStyle = "rgb(90, 80, 15)";
			ctx.lineWidth = 2 * sf;
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
			ctx.stroke();
			
			ctx.strokeStyle = "rgb(200, 180, 40)";
			ctx.lineWidth = 1 * sf;
			ctx.beginPath();
			ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
			ctx.stroke();
		};
		
		this.hasSot = true;
		this.sot = function() {
			this.globalActions = 2;
			this.routeLimit = 3;
			this.hasBeenChosen = false;
		}
		
		this.hasAction = true;
		this.hasBeenChosen = false;
		this.action = function() {
			if (this.globalActions > 0 || this.hasBeenChosen) {
				if (!this.hasBeenChosen) {
					this.hasBeenChosen = true;
					this.globalActions --;
					
					if (this.composite[0]) {
						this.composite[0].globalActions --;
					}
					
					if (this.composite[1]) {
						this.composite[1].globalActions --;
					}
				}
				for (var gong = 0; gong < this.currentRouting.length; gong ++) {
				this.routeLimit --;
		        var c = this.currentRouting[gong];
				//inp is the piece that is getting the item
		        var inp = accessPoint(c.input.x, c.input.y);
				//out is the piece that is giving the item
		        var out = accessPoint(c.out.x, c.out.y);
				var item = 0;
				if (out) {
					if (out.hasCompositeInventory) {
						item = out.compositeSiphon();
					} else if (out.inventory) {
						if (out.inventory.length) {
							item = out.inventory.pop();
						}
					}
				}
				console.log(item);
				if (item && inp) {
				  if (inp.inventory) {
		          	if (inp.inventory.length < inp.inventorySize) {
		          	  inp.pushItem(item);
		          	}
				  }
		        }
		      }
			  this.currentRouting = [];
		  }
		};
		
		this.actionDraw = function(t, x, y) {
			
		};
	} else if (this.type == "jailbreak generator") {
		this.isComposite = true;
		this.composite = [];
		
		this.hasCompositeHealth = false;
		this.health = 3;
		
		this.hasCompositeInventory = false;
		this.inventory = [];
		this.inventorySize = 2;
		
		this.compositeDeath = function() {
			var t = getCoordsOnPlatform(this.x, this.y);
			t.platform.grid[t.x - 1][t.y - 1] = 0;
		};
		
		this.hasRouting = true;
		this.currentRouting = [];
		this.routeLimit = 2;
		this.origins = [{x: this.x, y: this.y}];
		if (this.direction == "up") {
			this.targets = [{x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y}];
		} else if (this.direction == "down") {
			this.targets = [{x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y}];
		} else if (this.direction == "left") {
			this.targets = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y}, {x: this.x, y: this.y + 1}];
		} else {
			this.targets = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 1}];
		}
		
		this.hasMovementUpdate = true;
	    this.movementUpdate = function() {
			this.origins = [{x: this.x, y: this.y}];
			if (this.direction == "up") {
				this.targets = [{x: this.x, y: this.y - 1}, {x: this.x - 1, y: this.y - 1}, {x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y}];
			} else if (this.direction == "down") {
				this.targets = [{x: this.x, y: this.y + 1}, {x: this.x + 1, y: this.y + 1}, {x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y}];
			} else if (this.direction == "left") {
				this.targets = [{x: this.x + 1, y: this.y}, {x: this.x + 1, y: this.y + 1}, {x: this.x, y: this.y + 1}, {x: this.x - 1, y: this.y + 1}, {x: this.x - 1, y: this.y}, {x: this.x, y: this.y + 1}];
			} else {
				this.targets = [{x: this.x - 1, y: this.y}, {x: this.x - 1, y: this.y - 1}, {x: this.x, y: this.y - 1}, {x: this.x + 1, y: this.y - 1}, {x: this.x + 1, y: this.y}, {x: this.x, y: this.y - 1}];
			}
	    };
		
		this.globalActions = 1;
		
		this.draw = function(x, y) {
			if (this.composite.length < 2) {
				var a = 0;
				var t1 = accessPoint(this.x + 1, this.y + 1);
				var t2 = accessPoint(this.x, this.y + 1);
				if (this.direction == "up") {
					a = Math.PI * -0.5;
					t1 = accessPoint(this.x + 1, this.y - 1);
					t2 = accessPoint(this.x + 1, this.y);
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
					t1 = accessPoint(this.x - 1, this.y + 1);
					t2 = accessPoint(this.x - 1, this.y);
				} else if (this.direction == "left") {
					a = Math.PI;
					t1 = accessPoint(this.x - 1, this.y - 1);
					t2 = accessPoint(this.x, this.y - 1);
				}
				if (t1) {
					if (t1.type == "jailbreak focus") {
						this.composite.push(t1);
					}
				}
				
				if (t2) {
					if (t2.type == "jailbreak body") {
						this.composite.push(t2);
					}
				}
			} else {
				var a = 0;
				if (this.direction == "up") {
					a = Math.PI * -0.5;
				} else if (this.direction == "down") {
					a = Math.PI * 0.5;
				} else if (this.direction == "left") {
					a = Math.PI;
				}
			}
			
			x += 12.5;
			y += 12.5;
			
			ctx.strokeStyle = "rgb(60, 60, 60)";
			ctx.lineWidth = 10 * sf;
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * 10) * sf, (y + Math.sin(a + Math.PI * 0.5) * 10) * sf);
			ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
			ctx.stroke();
			
			ctx.fillStyle = "rgb(220, 220, 220)";
			ctx.beginPath();
			ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
			ctx.fill();
			
			ctx.strokeStyle = "rgb(20, 20, 20)";
			ctx.lineWidth = 1.5 * sf;
			ctx.beginPath();
			ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
			ctx.stroke();
			
			ctx.fillStyle = "rgb(35, 35, 35)";
			var ta = Math.PI * (1/6) + a + Math.PI * 0.5;
			for(var gilb = 0; gilb < 5; gilb ++) {
				ctx.beginPath();
				ctx.arc((x + Math.cos(ta) * 6.5) * sf, (y + Math.sin(ta) * 6.5) * sf, 2 * sf, 0, Math.PI * 2, false);
				ctx.fill();
				ta += Math.PI * (-1/3);
			}
			
			ctx.beginPath();
			ctx.moveTo(x * sf, y * sf);
			ctx.arc(x * sf, y * sf, 11.5 * sf, (a + Math.PI * (1 - 1/16)), (a + Math.PI * (1 + 1/8)), false);
			ctx.fill();
		};
		
		this.hasSot = true;
		this.sot = function() {
			this.globalActions = 2;
			this.routeLimit = 2;
			this.hasBeenChosen = false;
		}
		
		this.hasAction = true;
		this.hasBeenChosen = false;
		
		this.action = function() {
			if (this.hasBeenChosen || this.globalActions > 0) {
				if (!this.hasBeenChosen) {
					this.hasBeenChosen = true;
					this.globalActions --;
					
					if (this.composite[0]) {
						this.composite[0].globalActions --;
						console.log("0 lost actions");
					}
					
					if (this.composite[1]) {
						this.composite[1].globalActions --;
						console.log("1 lost actions");
					}
				}
			
				for(var g = 0; g < 2; g ++) {
					if (this.inventory.length < this.inventorySize) {
						this.inventory.push("energy");
					}
				}
				
				for (var gong = 0; gong < this.currentRouting.length; gong ++) {
					this.routeLimit --;
		        	var c = this.currentRouting[gong];
					//inp is the piece that is getting the item
		        	var inp = accessPoint(c.input.x, c.input.y);
					//out is the piece that is giving the item
		        	var out = accessPoint(c.out.x, c.out.y);
					var item = 0;
					if (out) {
						if (out.hasCompositeInventory) {
							item = out.compositeSiphon();
						} else if (out.inventory) {
							if (out.inventory.length) {
								item = out.inventory.pop();
							}
						}
					}
					console.log(item);
					if (item && inp) {
					  if (inp.inventory) {
		        	  	if (inp.inventory.length < inp.inventorySize) {
		        	  	  inp.pushItem(item);
		        	  	}
					  }
		        	}
		        }
			    this.currentRouting = [];
			}
		};
		
		this.actionDraw = function(t, x, y) {
			
		};
	} else if (this.type == "sand gatherer") {
		this.health = 2;
		this.inventory = [];
		this.inventorySize = 2;
		this.canAutoOut = true;
		this.isAutoOut = false;
		this.autoOutConfig = "right";
		this.noRepackage = true;
		
		//0 = collector at top, 120 = collector at bottom
		this.anim = 0;
		this.animRate = 1;
		
		this.isDone = false;
		
		this.draw = function(x, y) {
			if (!this.isDone) {
				this.anim += this.animRate;
			}
			
			if (this.anim > 120 || this.anim < 0) {
				this.animRate *= -1;
			}
			
			x += 12.5;
			y += 12.5;
			
			ctx.strokeStyle = "rgb(150, 150, 120)";
			ctx.lineWidth = 2 * sf;
			
			ctx.beginPath();
			ctx.moveTo((x - 10) * sf, (y - 5 + this.anim * 0.075) * sf);
			ctx.lineTo((x + 10) * sf, (y - 5 + this.anim * 0.075) * sf);
			ctx.stroke();
			
			ctx.lineWidth = 1.5 * sf;
			
			for(var gilb = 0; gilb < 5; gilb ++) {
				ctx.beginPath();
				ctx.moveTo((x - 7.5 + gilb * 3.75) * sf, (y - 5 + this.anim * 0.075) * sf);
				ctx.lineTo((x - 7.5 + gilb * 3.75) * sf, (y - 1.5 + this.anim * 0.075) * sf);
				ctx.stroke();
			}
			
			var points = [{x: 11, y: -10}, {x: 11, y: 7.5}, {x: 6, y: 11}, {x: -6, y: 11}, {x: -11, y: 7.5}, {x: -11, y: -10}, {x: -5, y: -10}, {x: -5, y: -6}, {x: -9, y: -6}, {x: -9, y: 2.5}, {x: -7.5, y: 6.5}, {x: 7.5, y: 6.5}, {x: 9, y: 2.5}, {x: 9, y: -6}, {x: 5, y: -6}, {x: 5, y: -10}];
			
			ctx.fillStyle = "rgb(150, 150, 90)";
			
			ctx.beginPath();
			for(var gilb = 0; gilb < points.length; gilb ++) {
				if (gilb == 0) {
					ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
				} else {
					ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
				}
			}
			ctx.fill();
			
			ctx.strokeStyle = "rgb(50, 35, 20)";
			ctx.lineWidth = 1 * sf;
			
			ctx.beginPath();
			for(var gilb = 0; gilb < points.length; gilb ++) {
				if (gilb == 0) {
					ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
				} else {
					ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
				}
			}
			ctx.lineTo((x + points[0].x) * sf, (y + points[0].y) * sf);
			ctx.lineTo((x + points[1].x) * sf, (y + points[1].y) * sf);
			ctx.stroke();
		};
		
		
		
		this.hasEot = true;
		this.hasDoneEot = false;
		this.eot = function() {
			this.hasDoneEot = true;
			if (accessSand(this.x, this.y) > 0) {
				if (this.inventory.length < this.inventorySize) {
					this.inventory.push("sand");
					var p = getCoordsOnPlatform(this.x, this.y);
					p.platform.sand[p.x - 1][p.y - 1] --;
				}
			} else {
				this.isDone = true;
			}
			
			if (this.isAutoOut && this.inventory.length > 0) {
	        var t;
	        if (this.autoOutConfig == "up") {
	          t = accessPoint(this.x, this.y - 1, this.level);
	        } else if (this.autoOutConfig == "left") {
	          t = accessPoint(this.x - 1, this.y, this.level);
	        } else if (this.autoOutConfig == "down") {
	          t = accessPoint(this.x, this.y + 1, this.level);
	        } else {
	          t = accessPoint(this.x + 1, this.y, this.level);
	        }
	        if (t) {
	          if (t.hasCompositeInventory) {
	            var l = this.inventory.pop();
	            if (!t.compositeInventoryPush(l)) {
	              this.inventory.push(l);
	            }
	          } else if (t.inventory) {
	            if (t.inventory.length < t.inventorySize) {
	              var l = this.inventory.pop();
	              t.inventory.push(l);
	            }
	          }
	        }
	      }
		};
		
		this.eotDraw = function(x, y) {
			if (!this.isDone) {
				this.anim += this.animRate * 10;
			}
		}
	} else if (this.type == "refractor") {
		this.health = 1;
		this.inventory = [];
		this.inventorySize = 2;
		this.damageModifiers.push({type: "beam", cap: true, value: 0});
		
		this.glassOffset = 0;
		
		this.draw = function(x, y) {
			this.glassOffset += Math.PI * 0.006;
			
			if (this.glassOffset > Math.PI * 2) {
				this.glassOffset -= Math.PI * 2;
			}
			
			x += 12.5;
			y += 12.5;
			
			ctx.fillStyle = "rgb(80, 80, 80)";
			
			var colors = ["rgb(120, 120, 120)", "rgb(60, 60, 60)", "rgb(80, 80, 80)", "rgb(100, 100, 100)"];
			
			var points = [[{x: 4, y: -5}, {x: 7.5, y: 0}, {x: 4, y: 5}, {x: -4, y: 5}, {x: -7.5, y: 0}, {x: -4, y: -5}],
				[{x: 7.5, y: 0}, {x: 7.5, y: 5.5}, {x: 4, y: 10.5}, {x: 4, y: 5}],
				[{x: 4, y: 10.5}, {x: -4, y: 10.5}, {x: -4, y: 5}, {x: 4, y: 5}],
				[{x: -7.5, y: 0}, {x: -7.5, y: 5.5}, {x: -4, y: 10.5}, {x: -4, y: 5}]];
			
			for(var gilb = 0; gilb < this.inventory.length; gilb ++) {
				if (this.inventory[gilb] == "glass") {
					var yoff = Math.sin(this.glassOffset) * 3;
					
					points.push([{x: 6, y: -7.5 + yoff}, {x: 0, y: -5.5 + yoff}, {x: 0, y: -12 + yoff}]);
					points.push([{x: 6, y: -7.5 + yoff}, {x: 0, y: -0.5 + yoff}, {x: 0, y: -5.5 + yoff}]);
					points.push([{x: -6, y: -7.5 + yoff}, {x: 0, y: -0.5 + yoff}, {x: 0, y: -5.5 + yoff}]);
					points.push([{x: -6, y: -7.5 + yoff}, {x: 0, y: -5.5 + yoff}, {x: 0, y: -12 + yoff}]);
					
					colors.push("rgba(255, 255, 255, 0.5)");
					colors.push("rgba(200, 200, 200, 0.6)");
					colors.push("rgba(170, 170, 170, 0.7)");
					colors.push("rgba(200, 200, 200, 0.6)");
					
					var a = rand(Math.PI * 2);
					
					if (ran(60) == 0) {
						particles.push(new particle(x, y - 7.5 + yoff, 4 + ran(3), 80 + ran(40), {color: "rgba(200, 200, 200, 0.5)", shape: "circle", velocity: {mx: Math.cos(a) * 0.6, my: Math.sin(a) * 0.6}, end: "shrink"}));
					}
					if (ran(600) == 0) {
						particles.push(new particle(x, y - 7.5 + yoff, 8 + ran(10), 80 + ran(40), {color: "rgba(200, 200, 200, 0.5)", shape: "circle", velocity: {mx: Math.cos(a) * 0.6, my: Math.sin(a) * 0.6}, end: "shrink"}));
					}
					break;
				}
			}
			
			ctx.lineWidth = 1.25 * sf;
			ctx.strokeStyle = "rgb(0, 0, 0)";
			ctx.lineJoin = "bevel";
			
			for(var bilb = 0; bilb < points.length; bilb ++) {
				ctx.fillStyle = colors[bilb];
				
				ctx.beginPath();
				for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
					if (gilb == 0) {
						ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
					} else {
						ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
					}
				}
				ctx.fill();
				
				ctx.beginPath();
				for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
					if (gilb == 0) {
						ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
					} else {
						ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
					}
				}
				ctx.lineTo((x + points[bilb][0].x) * sf, (y + points[bilb][0].y) * sf);
				ctx.lineTo((x + points[bilb][1].x) * sf, (y + points[bilb][1].y) * sf);
				ctx.stroke();
			}
			
			ctx.lineJoin = "miter";
		};
		
		this.hasEot = true;
		this.hasDoneEot = false;
		this.eot = function() {
			this.hasDoneEot = true;
			
			var hasGlass = false;
			for(var gilb = 0; gilb < this.inventory.length; gilb ++) {
				if (this.inventory[gilb] == "glass") {
					hasGlass = true;
					break;
				}
			}
			
			if (hasGlass) {
				var ts = [accessPoint(this.x - 1, this.y, this.level), accessPoint(this.x + 1, this.y, this.level), accessPoint(this.x, this.y - 1, this.level), accessPoint(this.x, this.y + 1, this.level)];
				
				for(var gilb = 0; gilb < ts.length; gilb ++) {
					if (ts[gilb]) {
						if (ts[gilb].inventory) {
							ts[gilb].pushItem("energy");
						}
					}
				}
			}
		};
		
		this.eotDraw = function(t, x, y) {
			
		}
	} else if (this.type == "director") {
		this.health = 2;
		this.inventory = [];
		this.inventorySize = 2;
		this.hasRouting = true;
		this.currentRouting = [];
	    this.origins = [];
	    this.targets = [];
	    this.routeLimit = 2;
		
		this.flashValues = function() {
			this.updateRouting();
		};
		
		this.updateRouting = function() {
			this.origins = [];
			this.targets = [];
			this.currentRouting = [];
			var tiles = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, 0]]
			if (this.direction == "up" || this.direction == "down") {
				tiles.push([0, -2]);
				tiles.push([0, 2]);
			} else {
				tiles.push([-2, 0]);
				tiles.push([2, 0]);
			}
			
			for(var gilb = 0; gilb < tiles.length; gilb ++) {
				this.origins.push({x: this.x + tiles[gilb][0], y: this.y + tiles[gilb][1]});
				this.targets.push({x: this.x + tiles[gilb][0], y: this.y + tiles[gilb][1]});
			}
		};
		
		this.updateRouting();
		
		this.hasMovementUpdate = true;
		this.movementUpdate = function() {
			this.updateRouting();
		}
		
		this.draw = function(x, y) {
			x += 12.5;
			y += 12.5;
			
			var a = 0;
			if (this.direction == "up") {
				a = Math.PI * -0.5;
			} else if (this.direction == "down") {
				a = Math.PI * 0.5;
			} else if (this.direction == "left") {
				a = Math.PI;
			}
			
			ctx.strokeStyle = "rgb(0, 0, 0)";
			ctx.lineWidth = 9 * sf;
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI) * 12) * sf, (y + Math.sin(a + Math.PI) * 12) * sf);
			ctx.lineTo((x + Math.cos(a) * 12) * sf, (y + Math.sin(a) * 12) * sf);
			ctx.stroke();
			
			ctx.lineWidth = 8 * sf;
			ctx.beginPath();
			ctx.moveTo((x - 9) * sf, (y - 9) * sf);
			ctx.lineTo((x + 9) * sf, (y + 9) * sf);
			ctx.moveTo((x + 9) * sf, (y - 9) * sf);
			ctx.lineTo((x - 9) * sf, (y + 9) * sf);
			ctx.stroke();
			
			ctx.strokeStyle = "rgb(180, 180, 180)";
			ctx.lineWidth = 7 * sf;
			ctx.beginPath();
			ctx.moveTo((x + Math.cos(a + Math.PI) * 11) * sf, (y + Math.sin(a + Math.PI) * 11) * sf);
			ctx.lineTo((x + Math.cos(a) * 11) * sf, (y + Math.sin(a) * 11) * sf);
			ctx.stroke();
			
			ctx.strokeStyle = "rgb(80, 80, 80)";
			ctx.lineWidth = 6 * sf;
			ctx.beginPath();
			ctx.moveTo((x - 9) * sf, (y - 9) * sf);
			ctx.lineTo((x + 9) * sf, (y + 9) * sf);
			ctx.moveTo((x + 9) * sf, (y - 9) * sf);
			ctx.lineTo((x - 9) * sf, (y + 9) * sf);
			ctx.stroke();
		};
		
		this.hasSot = true;
		this.sot = function() {
			this.routeLimit = 2;
		};
		
	    this.hasEot = true;
	    this.hasDoneEot = false;
	    this.eot = function() {
	      for (var gong = 0; gong < this.currentRouting.length; gong ++) {
			this.routeLimit --;
	        var c = this.currentRouting[gong];
			//inp is the piece that is getting the item
	        var inp = accessPoint(c.input.x, c.input.y);
			//out is the piece that is giving the item
	        var out = accessPoint(c.out.x, c.out.y);
			var item = 0;
			if (out) {
				if (out.hasCompositeInventory) {
					item = out.compositeSiphon();
				} else if (out.inventory) {
					if (out.inventory.length) {
						item = out.inventory.pop();
					}
				}
			}
			if (item && inp) {
			  if (inp.inventory) {
	          	if (inp.inventory.length < inp.inventorySize) {
	          	  inp.pushItem(item);
	          	}
			  }
	        }
	      }
	      if (this.routeLimit == 0) {
		  	this.hasDoneEot = true;
		  }
		  this.currentRouting = [];
	    };
		
	    this.eotDraw = function(x, y) {
	
	    };
	} else if (this.type == "pillar") {
		this.health = 4;
		
		this.isMoving = false;
		this.moveAnim = 0;
		
		this.isMovable = false;
		
		this.movableTiles = [{x: -1, y: 0}, {x: -1, y: -1}, {x: 0, y: -1}, {x: 1, y: -1}, {x: 1, y: 0}, {x: 1, y: 1}, {x: 0, y: 1}, {x: -1, y: 1}, {x: -2, y: 0}, {x: -2, y: -1}, {x: -1, y: -2}, {x: 0, y: -2}, {x: 1, y: -2}, {x: 2, y: -1}, {x: 2, y: 0}, {x: 2, y: 1}, {x: 1, y: 2}, {x: 0, y: 2}, {x: -1, y: 2}, {x: -2, y: 1}]
		
		this.specialMovesLeft = 1;
		
		this.hasSot = true;
		this.sot = function() {
			this.specialMovesLeft = 1;
		}
		
		this.anim = 0;
		this.draw = function(x, y) {
			x += 12.5;
			y += 12.5;
			
			this.anim ++;
			
			if (this.anim > 150) {
				this.anim -= 150;
			}
			
			var a = Math.PI * -0.5;
			
			var colors = ["rgb(60, 0, 0)"];
			var shapes = [[{x: -10, y: -12.5}, {x: 10, y: -12.5}, {x: 6.5, y: -7.5}, {x: 6.5, y: 7.5}, {x: 10, y: 12.5}, {x: -10, y: 12.5}, {x: -6.5, y: 7.5}, {x: -6.5, y: -7.5}]];
			
			for(var l = 0; l < shapes.length; l++) {
				ctx.fillStyle = colors[l];
				ctx.beginPath();
				for(var g = 0; g < shapes[l].length; g++) {
					if (g == 0) {
						ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					} else {
						ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
					}
				}
				ctx.fill();
			}
			
			var w = 0.6;
			
			var t = 20 / 6;
			
			var v = 13 / 6;
			
			var b = this.anim / 150 * Math.PI * 2
			
			for(var gilb = 0; gilb < 5; gilb ++) {
				ctx.fillStyle = "rgb(" + (200 + 40 * (1 - Math.sin(b)) - Math.abs(2 - gilb) * (40 + 40 * (1 - Math.sin(b)))) + ", " + (60 + Math.abs(2 - gilb) * -20) + ", 10)";
				ctx.beginPath();
				ctx.moveTo((x - 10 + t * (gilb + 1) + w) * sf, (y - 12.5) * sf);
				ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y - 7.5) * sf);
				b += Math.PI * 0.16;
				ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y + 7.5) * sf);
				ctx.lineTo((x - 10 + t * (gilb + 1) + w) * sf, (y + 12.5) * sf);
				ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y + 12.5) * sf);
				ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y + 7.5) * sf);
				b += Math.PI * 0.16;
				ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y - 7.5) * sf);
				ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y - 12.5) * sf);
				ctx.fill();
				
				b += Math.PI * 0.16;
			}
			
			x -= 12.5;
			y -= 12.5;
			
			if (this.isMoving) {
				this.moveAnim ++;
				if (this.moveAnim < 90) {
					var height = this.moveAnim * 0.6;
					
					var g = ctx.createLinearGradient((x) * sf, (y - height) * sf, x * sf, y * sf);
					
					g.addColorStop(0, "rgba(255, 200, 200, 0.2");
					g.addColorStop(1, "rgba(120, 0, 0, 0.8)");
					
					ctx.fillStyle = g;
					ctx.fillRect((x + 6.75) * sf, (y - height) * sf, 12.5 * sf, height * sf);
					
					x += 12.5;
					y += 12.5;
					auras.push({fillColor: "rgba(250, 60, 50, " + (this.moveAnim / 90 * 0.3) + ")", strokeColor: "rgba(100, 0, 0, " + (this.moveAnim / 90 * 0.8) + ")", points: [
						{x: x - 62.5, y: y - 37.5}, {x: x - 37.5, y: y - 37.5}, {x: x - 37.5, y: y - 62.5}, {x: x + 37.5, y: y - 62.5}, {x: x + 37.5, y: y - 37.5}, {x: x + 62.5, y: y - 37.5}, {x: x + 62.5, y: y + 37.5}, {x: x + 37.5, y: y + 37.5}, {x: x + 37.5, y: y + 62.5}, {x: x - 37.5, y: y + 62.5}, {x: x - 37.5, y: y + 37.5}, {x: x - 62.5, y: y + 37.5}]});
				} else {
					var a = (this.moveAnim - 90) * Math.PI * 0.02;
					var height = 54 + Math.sin(a) * 8;
					
					var g = ctx.createLinearGradient((x) * sf, (y - height) * sf, x * sf, y * sf);
					
					g.addColorStop(0, "rgba(255, 200, 200, 0.2");
					g.addColorStop(1, "rgba(120, 0, 0, 0.8)");
					
					ctx.fillStyle = g;
					ctx.fillRect((x + 6.75) * sf, (y - height) * sf, 12.5 * sf, height * sf);
					
					x += 12.5;
					y += 12.5;
					auras.push({fillColor: "rgba(250, 60, 50, 0.3)", strokeColor: "rgba(100, 0, 0, 0.8)", points: [
						{x: x - 62.5, y: y - 37.5}, {x: x - 37.5, y: y - 37.5}, {x: x - 37.5, y: y - 62.5}, {x: x + 37.5, y: y - 62.5}, {x: x + 37.5, y: y - 37.5}, {x: x + 62.5, y: y - 37.5}, {x: x + 62.5, y: y + 37.5}, {x: x + 37.5, y: y + 37.5}, {x: x + 37.5, y: y + 62.5}, {x: x - 37.5, y: y + 62.5}, {x: x - 37.5, y: y + 37.5}, {x: x - 62.5, y: y + 37.5}]});
				}
				x -= 12.5;
				y -= 12.5;
			}
			
			if (!isMovingPiece && mouseInside((x) * sf, (y) * sf, 25 * sf, 25 * sf) && activePlayer == this.player && md) {
				md = false;
				if (this.isMoving) {
					mode = "none";
					this.isMoving = false;
				} else {
					mode = "moving";
					this.isMoving = true;
					this.moveAnim = 0;
					activeMover = this;
				}
			}
		};
	}
};




piece.prototype.die = function() {
  if (this.type == "p1 base" || this.type == "p1 base storage" || this.type == "p1 base expansion") {
  	hasEndedGame = true;
	winningPlayer = 2;
  }
  if (this.type == "p2 base" || this.type == "p2 base storage" || this.type == "p2 base expansion") {
  	hasEndedGame = true;
	winningPlayer = 1;
  }
  if (this.isComposite) {
    this.compositeDeath();
  } else {
    var r = getCoordsOnPlatform(this.x, this.y);
    // console.log("x: " + r.x + ", y: " + r.y);
    // console.log("this.x: " + this.x + ", this.y: " + this.y);
    // console.log(r.platform.grid[r.x][r.y])
    r.platform.grid[r.x - 1][r.y - 1] = 0;
  }
};

var hasEndedGame = false;
var winningPlayer = 1;

var endGame = function(player) {
	alert("player " + player + " wins!");
	set_status(gameId, "open");
	remove_player(gameId, username);
	whereAt = "mainMenu";
	isMultiplayer = false;
	matchStatus = "not connected";
}

var under = function(x, y, type, player, level) {
  this.x = x;
  this.y = y;
  this.type = type;
  this.player = player;
  this.level = level;

  if (this.type == "pipework") {
    this.health = 2;
    this.inventory = [];
    this.inventorySize = 1;
    
    this.draw = function(x, y) {
      ctx.fillStyle = "rgb(150, 150, 150)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 4.5 * sf;
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 13) * sf);
      ctx.lineTo((x + 25) * sf, (y + 13) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(100, 100, 100)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 13) * sf);
      ctx.lineTo((x + 25) * sf, (y + 13) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 4.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 19) * sf, (y + 25) * sf);
      ctx.lineTo((x + 19) * sf, y * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(100, 100, 100)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 19) * sf, (y + 25) * sf);
      ctx.lineTo((x + 19) * sf, y * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 6 * sf;
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 18) * sf);
      ctx.lineTo((x + 6) * sf, (y + 18) * sf);
      ctx.lineTo((x + 19) * sf, (y + 9) * sf);
      ctx.lineTo((x + 25) * sf, (y + 9) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(100, 100, 100)";
      ctx.lineWidth = 4.5 * sf;
      ctx.beginPath();
      ctx.moveTo(x * sf, (y + 18) * sf);
      ctx.lineTo((x + 6) * sf, (y + 18) * sf);
      ctx.lineTo((x + 19) * sf, (y + 9) * sf);
      ctx.lineTo((x + 25) * sf, (y + 9) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 5.25 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 4) * sf, (y + 25) * sf);
      ctx.lineTo((x + 4) * sf, (y + 10) * sf);
      ctx.lineTo((x + 15) * sf, (y + 4) * sf);
      ctx.lineTo((x + 15) * sf, y * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(100, 100, 100)";
      ctx.lineWidth = 3.75 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 4) * sf, (y + 25) * sf);
      ctx.lineTo((x + 4) * sf, (y + 10) * sf);
      ctx.lineTo((x + 15) * sf, (y + 4) * sf);
      ctx.lineTo((x + 15) * sf, y * sf);
      ctx.stroke();

      // for(var gong = 0; gong < thingles.length; gong ++) {
      //   var ex = x + 12.5;
      //   var ey = y + 12.5;
      //   ctx.fillStyle = "rgb(100, 100, 100)";
      //   ctx.beginPath();
      //   ctx.moveTo((ex + Math.cos(thingles[gong]) * 12.5 + Math.cos(thingles[gong] + Math.PI * -0.5) * 12.5) * sf, (ey + Math.sin(thingles[gong]) * 12.5 + Math.sin(thingles[gong] + Math.PI * -0.5) * 12.5) * sf);
      //   for(var pong = 0; pong < 10; pong ++) {
      //     var o = 3;
      //     if (pong % 2 == 1) {
      //       o = 1;
      //     }
      //     ctx.lineTo((ex + Math.cos(thingles[gong]) * (12.5 + o) + Math.cos(thingles[gong] + Math.PI * -0.5) * (12.5 - (pong * 2.5))) * sf, (ey + Math.sin(thingles[gong]) * (12.5 + o) + Math.sin(thingles[gong] + Math.PI * -0.5) * (12.5 - (pong * 2.5))) * sf);
      //   }
      //   ctx.lineTo((ex + Math.cos(thingles[gong]) * 12.5 + Math.cos(thingles[gong] + Math.PI * 0.5) * 12.5) * sf, (ey + Math.sin(thingles[gong]) * 12.5 + Math.sin(thingles[gong] + Math.PI * 0.5) * 12.5) * sf);
      //   ctx.fill();
      // }
      ctx.fillStyle = "rgb(60, 60, 60)";
      //cardinal
      var a = accessUnder(this.x, this.y - 1, this.level)
      if (!a) {
        ctx.fillRect(x * sf, y * sf, 25 * sf, 3 * sf);
      }
      var b = accessUnder(this.x, this.y + 1, this.level)
      if (!b) {
        ctx.fillRect(x * sf, (y + 22) * sf, 25 * sf, 3 * sf);
      }
      var c = accessUnder(this.x - 1, this.y, this.level)
      if (!c) {
        ctx.fillRect(x * sf, y * sf, 3 * sf, 25 * sf);
      }
      var d = accessUnder(this.x + 1, this.y, this.level)
      if (!d) {
        ctx.fillRect((x + 22) * sf, y * sf, 3 * sf, 25 * sf);
      }
      //diagonal
      var t = accessUnder(this.x - 1, this.y - 1, this.level)
      if (!t && a && c) {
        ctx.fillRect(x * sf, y * sf, 3 * sf, 3 * sf);
      }
      var t = accessUnder(this.x + 1, this.y - 1, this.level)
      if (!t && a && d) {
        ctx.fillRect((x + 22) * sf, y * sf, 3 * sf, 3 * sf);
      }
      var t = accessUnder(this.x + 1, this.y + 1, this.level)
      if (!t && b && d) {
        ctx.fillRect((x + 22) * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
      var t = accessUnder(this.x - 1, this.y + 1, this.level)
      if (!t && b && c) {
        ctx.fillRect(x * sf, (y + 22) * sf, 3 * sf, 3 * sf);
      }
    }
  }

}

var projs = [];
var proj = function(x, y, dmg, type, player, level, other) {
  this.x = x;
  this.y = y;
  this.dmg = dmg;
  this.type = type;
  this.player = player;
  this.level = level;
  this.other = other;
  if (other.height != undefined) {
    this.height = other.height;
  }
  if (other.secondaryDmg != undefined) {
    this.secondaryDmg = other.secondaryDmg;
  }
  if (other.finalX != undefined) {
    this.finalX = other.finalX;
  }
  if (other.finalY != undefined) {
    this.finalY = other.finalY;
  }

  if (this.type == "artillery shell") {
    this.draw = function() {
      this.height += 8;
      ctx.fillStyle = "rgb(50, 50, 50)";
      ctx.beginPath();
      ctx.arc((this.finalX * 25 - 12.5) * sf, (this.finalY * 25 - 12.5 + this.height) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();

      if (this.height >= 0) {
        this.impact();
      }
    }
    this.impact = function() {
      //damaging
      var t = accessPoint(this.finalX, this.finalY, this.level);
      var ts = [accessPoint(this.finalX - 1, this.finalY, this.level), accessPoint(this.finalX, this.finalY - 1, this.level), accessPoint(this.finalX + 1, this.finalY, this.level), accessPoint(this.finalX, this.finalY + 1, this.level)];
      var hasHitBase = false;
      if (t) {
        if (t.isBase) {
          hasHitBase = true;
          t.takeDamage(1, "shell", this.player);
        } else {
          t.takeDamage(this.dmg, "shell", this.player);
        }
      }
      for (var gilb = 0; gilb < ts.length; gilb ++) {
        if (ts[gilb]) {
          if (ts[gilb].isBase) {
            if (!hasHitBase) {
              hasHitBase = true;
              ts[gilb].takeDamage(1, "shell", this.player);
            }
          } else {
            ts[gilb].takeDamage(this.secondaryDmg, "shell", this.player);
          }
        }
      }
      //drawing
      for(var gilb = 0; gilb < 30; gilb ++) {
        var angle = rand(Math.PI * 2);
        var speed = 2 + rand(2);
        var color = "rgba(0, 0, 0, " + (0.25 + rand(0.65)) + ")";
        particles.push(new particle(this.finalX * 25 - 12.5, this.finalY * 25 - 12.5, 8 + rand(8), 45 + ran(10), {velocity: {mx: Math.cos(angle) * speed, my: Math.sin(angle) * speed}, color: color, shape: "circle"}));
        //particles.push(new particle(this.finalX * 25 + 12.5 + Math.cos(angle) * 6, this.finalY * 25 + 12.5 + Math.cos(angle) * 6, 8, 45, {shape: "circle", color: color, velocity: {mx: Math.cos(altAngle) * 4, my: Math.sin(altAngle) * 4}}))
      }
      for(var gilb = 0; gilb < 30; gilb ++) {
        var angle = rand(Math.PI * 2);
        var speed = 3 + rand(4);
        var color = "rgb(255, " + ran(255) + ", 0)";
        particles.push(new particle(this.finalX * 25 - 12.5, this.finalY * 25 - 12.5, 6 + rand(5), 45 + ran(10), {velocity: {mx: Math.cos(angle) * speed, my: Math.sin(angle) * speed}, color: color, shape: "circle"}));
      }
      this.die();
    }
  } else if (this.type == "mosquito") {
  	if (this.target == undefined) {
		this.target = this.other.target;
	}
	if (this.distance == undefined) {
		this.distance = this.other.distance;
	}
	if (this.direction == undefined) {
		this.direction = this.other.direction;
	}
	if (this.offset == undefined) {
		this.offset = 0;
	}
	if (this.offsetTimer == undefined) {
		this.offsetTimer = 0;
	}
	
	this.draw = function() {
	
		this.offsetTimer ++;
        if (this.offsetTimer <= 90) {
          this.offset = rand(4.9) - 2.5;
        } else {
          this.offset += Math.pow(2.5, (-90 + this.offsetTimer) / 30);
        }
		
	var a = 0;
      if (this.direction == "up") {
        a = Math.PI * -0.5;
      } else if (this.direction == "down") {
        a = Math.PI * 0.5;
      } else if (this.direction == "left") {
        a = Math.PI;
      }
      x = this.x + Math.cos(a) * this.offset;
      y = this.y + Math.sin(a) * this.offset;
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(50, 50, 50)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 255, 255)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(180, 180, 180)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = 1.6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.stroke();
	  
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.stroke();
	
	if (this.offset >= this.distance) {
		this.target.takeDamage(this.dmg, "missile", this.player);
		this.die();
		for(var gong = 0; gong < 30; gong ++) {
            var na = rand(Math.PI * 2);
            var speed = 1 + rand(1.5);
            particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 10 + ran(8), 30 + ran(15), {color: "rgba(0, 0, 0, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
            var na = rand(Math.PI * 2);
            var speed = 3 + rand(2.5);
            particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 4 + ran(5), 20 + ran(10), {color: "rgba(255, " + ran(255) + ", 0, " + (rand(0.25) + 0.75) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
          }
	}
	var na = a + Math.PI * 0.65 + rand(Math.PI * 0.7);
        var speed = 1 + rand(1.5);
        particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 10 + ran(8), 30 + ran(15), {color: "rgba(0, 0, 0, " + (rand(0.4) + 0.25) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
        var na = a + Math.PI * 0.75 + rand(Math.PI * 0.5);
        var speed = 3 + rand(2.5);
        particles.push(new particle(x + 12.5 + Math.cos(na) * 12.5, y + 12.5 + Math.sin(na) * 12.5, 4 + ran(5), 20 + ran(10), {color: "rgba(255, " + ran(255) + ", 0, " + (rand(0.25) + 0.75) + ")", shape: "circle", velocity: {mx: Math.cos(na) * speed, my: Math.sin(na) * speed}}));
	}
  }
};

proj.prototype.die = function() {
  projs.splice(projs.indexOf(this), 1);
};




//Mark: end turn




//var timeBetweenActions = 30;
var currentAction = 0;




var isPicking = false;
var pickOptions = [];
var pickOptionsPointer = 0;




var pickRandomInArray = function(array, amount) {
  var newArr = [];
  var track = 0;
  while (track < amount) {
    var a = array[ran(array.length)];
    var same = false;
    for(var dingus = 0; dingus < newArr.length; dingus++) {
      if (newArr[dingus] == a) {
        same = true;
      }
    }
    if (!same) {
      track ++;
      newArr.push(a);
    }
  }
  return(newArr);
};




var removeAllFromArray = function(array, thing) {
  var newArray = array;
  for(var splorgus = 0; splorgus < newArray.length; splorgus ++) {
    if (newArray[splorgus] == thing) {
      newArray.splice(splorgus, 1);
      splorgus --;
    }
  }
  return newArray;
};
var drawSequence = function() {
  if (eotSequence.length > 0) {
    var index = eotSequence[currentAction]
	  index.eotDraw((index.x - 1) * 25, (index.y - 1) * 25);
    if (md) {
      md = false;
      index.eot();
      if (currentAction + 1 < eotSequence.length) {
        currentAction ++;
      } else {
        mode = "none";
      }
    }
  } else {
    mode = "sequencing";
  }
}
var endTurn = function() {
  itemSelected = 1;
  rotPieces = [];
	
  if (activePlayer == 1) {
    activePlayer = 2;
    p2.scrap += 30;
	
	if (p1.liquidCosts.mosquito > 0) {
		p1.liquidCosts.mosquito -= 3;
	}
    if (p2.rotationsLeft != undefined) {
      p2.rotationsLeft = 2;
    }
  } else {
	  gameTimer.timePerRound += gameTimer.timeChangePerRound;

	if (gameTimer.timePerRound < gameTimer.minTime) {
		gameTimer.timePerRound = gameTimer.minTime;
	}
	
	if (gameTimer.timePerRound < gameTimer.maxTime) {
		gameTimer.timePerRound = gameTimer.maxTime;
	}
    activePlayer = 1;
    p1.scrap += 30;
    turn ++;
	
	if (p2.liquidCosts.mosquito > 0) {
		p2.liquidCosts.mosquito -= 3;
	}




    if (p1.rotationsLeft != undefined) {
      p1.rotationsLeft = 2;
    }




        //do all start of turn checks here!
        if (turn == 2) {
          p1.abilities.push("rotate");
          p1.rotations = 2;
          p2.abilities.push("rotate");
          p2.rotations = 2;
        }
        if (turn == 3) {
			musicHandler.switchMusic(music.alloy);
			if (gameSettings.hasGoldSpawn) {
				if (isMultiplayer) {
					if (userPlayer == 1) {
						if (ran(2) == 0) {
	            			platforms[0].grid[0][3] = new piece(9, 7, "gold", 1, "up", "resource", "main");
	            			platforms[0].grid[7][4] = new piece(16, 8, "gold", 1, "up", "resource", "main");
							send_action("spawn", {x: 9, y: 7, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
							send_action("spawn", {x: 16, y: 8, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
	          			} else {
	            			platforms[0].grid[0][4] = new piece(9, 8, "gold", 1, "up", "resource", "main");
	            			platforms[0].grid[7][3] = new piece(16, 7, "gold", 1, "up", "resource", "main");
							send_action("spawn", {x: 9, y: 8, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
							send_action("spawn", {x: 16, y: 7, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
	          			}
					}
				} else {
	          		if (ran(2) == 0) {
	            		platforms[0].grid[0][3] = new piece(9, 7, "gold", 1, "up", "resource", "main");
	            		platforms[0].grid[7][4] = new piece(16, 8, "gold", 1, "up", "resource", "main");
	          		} else {
	            		platforms[0].grid[0][4] = new piece(9, 8, "gold", 1, "up", "resource", "main");
	            		platforms[0].grid[7][3] = new piece(16, 7, "gold", 1, "up", "resource", "main");
	          		}
				}
			}
        }
        if (turn == 4) {
          p1.abilities.push("move");
          p2.abilities.push("move");
        }
		if (turn == 5) {
			musicHandler.switchMusic(music.forbiddenfruit);
		}
        if (turn == 6) {
          p1.abilities.push("demolish");
          p2.abilities.push("demolish");
        }
		if (turn == 7) {
			musicHandler.switchMusic(music.something);
		}
		if (turn == 9) {
			musicHandler.switchMusic(music.motor);
		}
      }
  		
  	  if (turn == 1 && activePlayer == 2 && gameSettings.hasStartingOptions) {
	  	isPicking = true;
	  }
	  
	  if (gameTimer.carriesOver) {
		  if (activePlayer == 1) {
			if (gameTimer.currentTime > 0) {
				gameTimer.p1SavedTime = gameTimer.currentTime;
			}
		  	gameTimer.currentTime = gameTimer.timePerRound + gameTimer.p2SavedTime;
		  } else {
		  	if (gameTimer.currentTime > 0) {
				gameTimer.p2SavedTime = gameTimer.currentTime;
			}
		  	gameTimer.currentTime = gameTimer.timePerRound + gameTimer.p1SavedTime;
		  }
			
		} else {
  			gameTimer.currentTime = gameTimer.timePerRound;
  		}
      if (activePlayer == 1) {
        var p = p1;
      } else {
        var p = p2;
      }
      if (turn == 3 && gameSettings.tier1Econ.length) {
        pickOptions = pickRandomInArray(p.t1pool.eco, p.t1pool.eco.length);
        pickOptionsPointer = p.t1pool.eco;
		if (gameSettings.tier1AutoUnlocks.jumper) {
        	p.shopPool.push("jumper");
		}
		if (gameSettings.tier1AutoUnlocks.polluter) {
        	p.shopPool.push("polluter");
		}
		if (gameSettings.tier1AutoUnlocks.sandGatherer) {
			p.shopPool.push("sand gatherer");
        }
		isPicking = true;
      }
      if (turn == 4) {
		if (gameSettings.tier1Weapon.length) {
		    pickOptions = pickRandomInArray(p.t1pool.weapon, p.t1pool.weapon.length);
		    pickOptionsPointer = p.t1pool.weapon;
		    isPicking = true;
		}
		if (gameSettings.tier1AutoUnlocks.director) {
			p.shopPool.push("director");
		}
      }
      if (turn == 5) {
		if (gameSettings.hasAppraiser) {
			p.t1pool.eco.push("appraiser");
		}
		
		if (p.t1pool.eco.length) {
        	pickOptions = pickRandomInArray(p.t1pool.eco, p.t1pool.eco.length);
        	pickOptionsPointer = p.t1pool.eco;
			isPicking = true;
		}
		
		if (gameSettings.tier1AutoUnlocks.passiveHealer) {
        	p.shopPool.push("passive healer");
		}
		if (gameSettings.tier1AutoUnlocks.alloyHealer) {
        	p.shopPool.push("alloy healer");
		}
		if (gameSettings.tier1AutoUnlocks.firingArrayBp) {
        	p.shopPool.push("firing array bp");
		}
      }
      if (turn == 6) {
		if (p.t1pool.weapon.length) {
			if (gameSettings.hasMosquito) {
				p.t1pool.weapon.push("mosquito");
			}
	        pickOptions = pickRandomInArray(p.t1pool.weapon, p.t1pool.weapon.length);
	        pickOptionsPointer = p.t1pool.weapon;
	        isPicking = true;
			if (gameSettings.hasBoardExpansion) {
	        	isPulsing = true;
			}
		}
		if (gameSettings.tier1AutoUnlocks.pillar) {
			p.shopPool.push("pillar");
		}
      }
      if (turn == 7 && gameSettings.hasBoardExpansion) {
        pickOptions = pickRandomInArray(p.t2pool.weapon, p.t2pool.weapon.length);
        pickOptionsPointer = p.t2pool.weapon;
        isPicking = true;
        isSplitting = true;
        isPulsing = false;
		if (gameSettings.tier2AutoUnlocks.perfect) {
			p.shopPool.push("perfect");
		}
      }
      if (turn == 8 && gameSettings.hasBoardExpansion) {
        pickOptions = pickRandomInArray(p.t2pool.eco, p.t2pool.eco.length);
        pickOptionsPointer = p.t2pool.eco;
        isPicking = true;
		if (gameSettings.tier2AutoUnlocks.jailbreak) {
			p.shopPool.push("jailbreak");
		}
      }
      if (turn == 9 && gameSettings.hasBoardExpansion) {
        pickOptions = pickRandomInArray(p.t2pool.weapon, p.t2pool.weapon.length);
        pickOptionsPointer = p.t2pool.weapon;
        isPicking = true;
      }
	  if (turn == 10 && p.t2pool.eco.length) {
        pickOptions = pickRandomInArray(p.t2pool.eco, p.t2pool.eco.length);
        pickOptionsPointer = p.t2pool.eco;
        isPicking = true;
      }
      eotSequence = [];
      currentSequence = [];
	  target = 0;
      mode = "none";
      for(var i = 0; i < platforms.length; i++) {
        for(var j = 0; j < platforms[i].grid.length; j++) {
          for(var k = 0; k < platforms[i].grid[0].length; k++) {
            if (platforms[i].grid[j][k]) {
              if (platforms[i].grid[j][k].hasEot) {
                platforms[i].grid[j][k].hasDoneEot = false;
              }
			  if (platforms[i].grid[j][k].hasSot) {
			  	platforms[i].grid[j][k].sot();
			  }
              if (platforms[i].grid[j][k].isRepackaging) {
                if (platforms[i].grid[j][k].player == 1) {
                  p = p1;
                } else {
                  p = p2;
                }
                var found = false;
                for(var l = 0; l < p.items.length; l++) {
                  if (p.items[l].item == platforms[i].grid[j][k].type) {
                    found = true;
                    p.items[l].amount ++;
                    break;
                  }
                }
                if (!found) {
                  p.items.push({item: platforms[i].grid[j][k].type, amount: 1});
                }
                platforms[i].grid[j][k] = 0;
              }
            }
          }
        }
      }
}




var ghost = function(x, y, type, variant, rotation) {
	var drawArrow = function(ox, oy, angle) {
  	    ctx.fillStyle = "rgba(220, 200, 40, 0.8)"
  	    ctx.beginPath();
        ctx.moveTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
   	    ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 3) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 3) * 8)) * sf)
        ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 1.5) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 1.5) * 8)) * sf);
        ctx.fill()
		ctx.strokeStyle = "rgba(0, 0, 0, 0.8)";
		ctx.lineWidth = 1.25 * sf;
  	    ctx.beginPath();
        ctx.moveTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
   	    ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 3) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 3) * 8)) * sf)
        ctx.lineTo((x + 12.5 + ox + (Math.cos(angle + Math.PI * 2 / 1.5) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle + Math.PI * 2 / 1.5) * 8)) * sf);
		ctx.lineTo((x + 12.5 + ox + (Math.cos(angle) * 8)) * sf, (y + 12.5 + oy + (Math.sin(angle) * 8)) * sf);
        ctx.stroke()
      };
	if (type == "pipe") {
  	// right, down, left, up. 1 = input, 2 = output, 0 = nothing.
  	var pipeConfig = [0, 0, 0, 0]
  	if (variant == 1) {
    	if (rotation == "up") {
  			pipeConfig = [0, 1, 0, 2]
    	} else if (rotation == "down") {
    		pipeConfig = [0, 2, 0, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 0, 2, 0]
    	} else if (rotation == "right") {
    		pipeConfig = [2, 0, 1, 0]
    	}
  	} else if (variant == 2) {
    	if (rotation == "up") {
  			pipeConfig = [0, 1, 2, 0]
    	} else if (rotation == "down") {
    		pipeConfig = [2, 0, 0, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 2, 0, 0]
    	} else if (rotation == "right") {
    		pipeConfig = [0, 0, 1, 2]
    	}
    } else if (variant == 3) {
    	if (rotation == "up") {
  			pipeConfig = [2, 1, 0, 0]
    	} else if (rotation == "down") {
    		pipeConfig = [0, 0, 2, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 0, 0, 2]
    	} else if (rotation == "right") {
    		pipeConfig = [0, 2, 1, 0]
    	}
    } else if (variant == 4) {
    	if (rotation == "up") {
  			pipeConfig = [1, 0, 1, 2]
    	} else if (rotation == "down") {
    		pipeConfig = [1, 2, 1, 0]
    	} else if (rotation == "left") {
    		pipeConfig = [0, 1, 2, 1]
    	} else if (rotation == "right") {
    		pipeConfig = [2, 1, 0, 1]
    	}
    } else if (variant == 5) {
    	if (rotation == "up") {
  			pipeConfig = [0, 1, 1, 2]
    	} else if (rotation == "down") {
    		pipeConfig = [1, 2, 0, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 1, 2, 0]
    	} else if (rotation == "right") {
    		pipeConfig = [2, 0, 1, 1]
    	}
    } else if (variant == 6) {
    	if (rotation == "up") {
  			pipeConfig = [1, 1, 0, 2]
    	} else if (rotation == "down") {
    		pipeConfig = [0, 2, 1, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 0, 2, 1]
    	} else if (rotation == "right") {
    		pipeConfig = [2, 1, 1, 0]
    	}
    } else if (variant == 7) {
    	if (rotation == "up") {
  			pipeConfig = [1, 1, 1, 2]
    	} else if (rotation == "down") {
    		pipeConfig = [1, 2, 1, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 1, 2, 1]
    	} else if (rotation == "right") {
    		pipeConfig = [2, 1, 1, 1]
    	}
    } else if (variant == 8) {
    	if (rotation == "up") {
  			pipeConfig = [0, 1, 0, 0]
    	} else if (rotation == "down") {
    		pipeConfig = [0, 0, 0, 1]
    	} else if (rotation == "left") {
    		pipeConfig = [1, 0, 0, 0]
    	} else if (rotation == "right") {
    		pipeConfig = [0, 0, 1, 0]
    	}
    }
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect((x + 7) * sf, (y + 7) * sf, 11 * sf, 11 * sf);
    if (pipeConfig[0]) {
     	ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    	ctx.fillRect((x + 18) * sf, (y + 7) * sf, 7 * sf, 11 * sf);
      if (pipeConfig[0] == 1) {
      	drawArrow(25, 0, Math.PI)
      } else {
      	drawArrow(25, 0, 0)
      }
    }
    if (pipeConfig[1]) {
    	ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    	ctx.fillRect((x + 7) * sf, (y + 18) * sf, 11 * sf, 7 * sf);
      if (pipeConfig[1] == 1) {
      	drawArrow(0, 25, -Math.PI / 2)
      } else {
      	drawArrow(0, 25, Math.PI / 2)
      }
    }
    if (pipeConfig[2]) {
    	ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    	ctx.fillRect((x) * sf, (y + 7) * sf, 7 * sf, 11 * sf);
      if (pipeConfig[2] == 1) {
      	drawArrow(-25, 0, 0)
      } else {
      	drawArrow(-25, 0, Math.PI)
      }
    }
    if (pipeConfig[3]) {
    	ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    	ctx.fillRect((x + 7) * sf, (y) * sf, 11 * sf, 7 * sf);
      if (pipeConfig[3] == 1) {
      	drawArrow(0, -25, Math.PI / 2)
      } else {
      	drawArrow(0, -25, -Math.PI / 2)
      }
    }
  } else if (type == "chest") {
  	ctx.fillStyle = "rgba(20, 40, 170, 0.4)"
    ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
    ctx.strokeStyle = "rgba(220, 220, 220, 0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo((x + 10) * sf, (y + 11) * sf);
    ctx.lineTo((x + 16) * sf, (y + 11) * sf);
    ctx.stroke();
  } else if (type == "generator") {
  	ctx.fillStyle = "rgba(230, 170, 50, 0.6)"
    ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
    ctx.strokeStyle = "rgb(70, 70, 70, 0.6)"
    ctx.lineWidth = 2;
    ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf)
    ctx.beginPath();
    ctx.moveTo((x + 3) * sf, (y + 12.5) * sf);
    ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + 9.33) * sf, (y + 3) * sf);
    ctx.lineTo((x + 9.33) * sf, (y + 22) * sf);
    ctx.moveTo((x + 15.66) * sf, (y + 3) * sf);
    ctx.lineTo((x + 15.66) * sf, (y + 22) * sf);
    ctx.stroke();
  } else if (type == "harvester") {
    ctx.fillStyle = "rgba(170, 40, 0, 0.5)";
    ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
    ctx.fillStyle = "rgb(0, 0, 0, 0.5)";
    if (rotation == "up") {
      ctx.fillRect((x + 6) * sf, (y + 3) * sf, 13 * sf, 4 * sf);
    } else if (rotation == "left") {
      ctx.fillRect((x + 3) * sf, (y + 6) * sf, 4 * sf, 13 * sf);
    } else if (rotation == "down") {
      ctx.fillRect((x + 6) * sf, (y + 19) * sf, 13 * sf, 4 * sf);
    } else if (rotation == "right") {
      ctx.fillRect((x + 19) * sf, (y + 6) * sf, 4 * sf, 13 * sf);
    } 
    ctx.fillStyle = "rgb(200, 200, 200, 0.4)";
    ctx.beginPath();
    ctx.moveTo((x + 12.5 + Math.sin(0) * 10) * sf, (y + 12.5 + Math.sin(0) * 10) * sf);
    for(var i = 0; i < 16; i++) {
      ctx.lineTo((x + 12.5 + Math.cos(i * Math.PI / 4 - Math.PI / 8) * 4) * sf, (y + 12.5 + Math.sin(i * Math.PI / 4 - Math.PI / 8) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(i * Math.PI / 4) * 10) * sf, (y + 12.5 + Math.sin(i * Math.PI / 4) * 10) * sf);
    }
    ctx.fill();
    ctx.fillStyle = "rgb(80, 80, 80, 0.3)";
    ctx.beginPath();
    ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 2 * sf, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "devastator") {
    if (rotation == "up") {
      ctx.fillStyle = "rgba(70, 40, 160, 0.5)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 3) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 22) * sf);
      ctx.lineTo((x + 8) * sf, (y + 22) * sf);
      ctx.lineTo((x + 8) * sf, (y + 16) * sf);
      ctx.lineTo((x + 3) * sf, (y + 10) * sf);
      ctx.fill();
      ctx.moveTo((x + 22) * sf, (y + 22) * sf);
      ctx.lineTo((x + 17) * sf, (y + 22) * sf);
      ctx.lineTo((x + 17) * sf, (y + 16) * sf);
      ctx.lineTo((x + 22) * sf, (y + 10) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 0, 230, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 3) * sf);
      ctx.lineTo((x + 18) * sf, (y + 3) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 10) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.stroke();
    } else if (rotation == "down") {
      ctx.fillStyle = "rgba(70, 40, 160, 0.5)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 22) * sf);
      ctx.lineTo((x + 22) * sf, (y + 22) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 3) * sf);
      ctx.lineTo((x + 8) * sf, (y + 3) * sf);
      ctx.lineTo((x + 8) * sf, (y + 9) * sf);
      ctx.lineTo((x + 3) * sf, (y + 15) * sf);
      ctx.fill();
      ctx.moveTo((x + 22) * sf, (y + 3) * sf);
      ctx.lineTo((x + 17) * sf, (y + 3) * sf);
      ctx.lineTo((x + 17) * sf, (y + 9) * sf);
      ctx.lineTo((x + 22) * sf, (y + 15) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 0, 230, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 22) * sf);
      ctx.lineTo((x + 18) * sf, (y + 22) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 15) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.stroke();
    } else if (rotation == "left") {
      ctx.fillStyle = "rgba(70, 40, 160, 0.5)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 3) * sf);
      ctx.lineTo((x + 3) * sf, (y + 22) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 22) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 8) * sf);
      ctx.lineTo((x + 16) * sf, (y + 8) * sf);
      ctx.lineTo((x + 10) * sf, (y + 3) * sf);
      ctx.fill();
      ctx.moveTo((x + 22) * sf, (y + 22) * sf);
      ctx.lineTo((x + 22) * sf, (y + 17) * sf);
      ctx.lineTo((x + 16) * sf, (y + 17) * sf);
      ctx.lineTo((x + 10) * sf, (y + 22) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 0, 230, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 6) * sf);
      ctx.lineTo((x + 3) * sf, (y + 18) * sf);
      ctx.lineTo((x + 10) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.stroke();
    } else if (rotation == "right") {
      ctx.fillStyle = "rgba(70, 40, 160, 0.5)";
      ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 19 * sf);
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 22) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 22) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 3) * sf);
      ctx.lineTo((x + 3) * sf, (y + 8) * sf);
      ctx.lineTo((x + 9) * sf, (y + 8) * sf);
      ctx.lineTo((x + 15) * sf, (y + 3) * sf);
      ctx.fill();
      ctx.moveTo((x + 3) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 17) * sf);
      ctx.lineTo((x + 9) * sf, (y + 17) * sf);
      ctx.lineTo((x + 15) * sf, (y + 22) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(0, 0, 230, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 22) * sf, (y + 6) * sf);
      ctx.lineTo((x + 22) * sf, (y + 18) * sf);
      ctx.lineTo((x + 15) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.stroke();
    }
  } else if (type == "appraiser") {
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.fillRect((x + 3) * sf, (y + 16) * sf, 19 * sf, 9 * sf);
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 2 * sf;
    ctx.strokeRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 12 * sf);
    ctx.fillStyle = "rgba(120, 200, 230, 0.4)";
    ctx.fillRect((x + 3) * sf, (y + 3) * sf, 19 * sf, 12 * sf);
  } else if (type == "chipper") {
    if (rotation == "up") {
        ctx.fillStyle = "rgba(150, 150, 150, 0.5)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(255, 40, 30, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 8) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 9) * sf, (y - 1) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 16) * sf, (y - 1) * sf);
        ctx.stroke();
      } else if (rotation == "down") {
        ctx.fillStyle = "rgba(150, 150, 150, 0.5)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(255, 40, 30, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 8) * sf);
        ctx.lineTo((x + 17) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 8) * sf);
        ctx.lineTo((x + 8) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 16) * sf, (y + 26) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 9) * sf, (y + 26) * sf);
        ctx.stroke();
      } else if (rotation == "left") {
        ctx.fillStyle = "rgba(150, 150, 150, 0.5)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(255, 40, 30, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 8) * sf);
        ctx.lineTo((x + 17) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x - 1) * sf, (y + 9) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x - 1) * sf, (y + 16) * sf);
        ctx.stroke();
      } else if (rotation == "right") {
        ctx.fillStyle = "rgba(150, 150, 150, 0.5)";
        ctx.fillRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(255, 40, 30, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 8) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 8) * sf);
        ctx.lineTo((x + 8) * sf, (y + 21) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
        ctx.strokeRect((x + 4) * sf, (y + 4) * sf, 17 * sf, 17 * sf);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 26) * sf, (y + 9) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 26) * sf, (y + 16) * sf);
        ctx.stroke();
      }
  } else if (type == "cannon") {
    ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
    ctx.lineWidth = 9 * sf;
    var angle;
    if (rotation == "up") {
      angle = Math.PI * -0.75;
    } else if (rotation == "right") {
      angle = Math.PI * -0.25;
    } else if (rotation == "down") {
      angle = Math.PI * 0.25;
    } else {
      angle = Math.PI * 0.75;
    }
    ctx.beginPath();
    ctx.moveTo((x + 12.5) * sf, (y + 12.5) * sf);
    ctx.lineTo((x + 12.5 + Math.cos(angle) * 14) * sf, (y + 12.5 + Math.sin(angle) * 14) * sf);
    ctx.stroke();
    
    ctx.fillStyle = "rgba(100, 100, 100, 0.5)";
    ctx.beginPath();
    ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 8 * sf, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "jumper") {
    ctx.fillStyle = "rgba(220, 120, 0, 0.5)";
    var a = 0;
    if (rotation == "up") {
      a = Math.PI * -0.5;
    } else if (rotation == "down") {
      a = Math.PI * 0.5;
    } else if (rotation == "left") {
      a = Math.PI;
    } else {
      a = 0;
    }
    ctx.beginPath();
    ctx.moveTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
    a += Math.PI / 1.5;
    ctx.lineTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
    a += Math.PI / 1.5;
    ctx.lineTo((x + 12.5 + Math.cos(a) * 10) * sf, (y + 12.5 + Math.sin(a) * 10) * sf);
    ctx.fill();
  } else if (type == "drill s head") {
    ctx.fillStyle = "rgba(0, 80, 0, 0.5)";
    ctx.beginPath();
    ctx.moveTo(x * sf, y * sf);
    ctx.lineTo((x + 25) * sf, y * sf);
    ctx.lineTo((x + 25) * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
    ctx.fill();
      
    ctx.fillStyle = "rgba(130, 130, 130, 0.5)";
    ctx.beginPath();
    ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
    ctx.fill();




    ctx.strokeStyle = "rgba(30, 30, 30, 0.5)";
    ctx.lineWidth = 1.5 * sf;
    var a = 0;
    ctx.beginPath();
    ctx.moveTo((x + 12.5 + Math.cos(a) * 9) * sf, (y + 12.5 + Math.sin(a) * 9) * sf);
    for(var going = 0; going < 16; going ++) {
      a += Math.PI / 4;
      ctx.lineTo((x + 12.5 + Math.cos(a) * (9 - going / 2)) * sf, (y + 12.5 + Math.sin(a) * (9 - going / 2)) * sf);
    }
    ctx.stroke();
  } else if (type == "drill s body") {
    ctx.strokeStyle = "rgba(70, 140, 70, 0.5)";
    ctx.lineWidth = 4 * sf;
    ctx.strokeRect(x * sf, y * sf, 25 * sf, 25 * sf);
    ctx.fillStyle = "rgba(35, 70, 35, 0.5)";
    ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
    ctx.fillStyle = "rgba(125, 125, 125, 0.5)";
    ctx.beginPath();
    ctx.arc((x + 10) * sf, (y + 8) * sf, 4 * sf, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((x + 16) * sf, (y + 6) * sf, 2.5 * sf, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((x + 6) * sf, (y + 16) * sf, 3.25 * sf, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "smelter info") {
    ctx.fillStyle = "rgba(220, 150, 80, 0.5)";
    ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
    ctx.strokeStyle = "rgba(110, 75, 40, 0.5)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo(x * sf, y * sf);
    ctx.lineTo((x + 25) * sf, y * sf);
    ctx.lineTo((x + 25) * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.stroke();
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect((x + 4) * sf, (y + 7) * sf, 17 * sf, 12 * sf);
    ctx.strokeStyle = "rgba(30, 170, 30, 0.5)";
    ctx.lineWidth = 1.5 * sf;
    ctx.beginPath();
    ctx.moveTo((x + 6) * sf, (y + 10) * sf);
    ctx.lineTo((x + 19) * sf, (y + 10) * sf);
    ctx.moveTo((x + 6) * sf, (y + 13) * sf);
    ctx.lineTo((x + 19) * sf, (y + 13) * sf);
    ctx.moveTo((x + 6) * sf, (y + 16) * sf);
    ctx.lineTo((x + 12) * sf, (y + 16) * sf);
    ctx.stroke();
  } else if (type == "smelter input") {
    //dont mind the awful indenting :P
    ctx.fillStyle = "rgba(220, 150, 80, 0.5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgba(110, 75, 40, 0.5)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo(x * sf, y * sf);
    ctx.lineTo((x + 25) * sf, y * sf);
    ctx.lineTo((x + 25) * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.stroke();
      if (rotation == "up") {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.stroke();




        ctx.fillStyle = "rgba(70, 5, 20, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 19) * sf, (y + 21) * sf);
        ctx.lineTo((x + 11.5) * sf, (y + 13) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 21) * sf, (y + 19) * sf);
        ctx.lineTo((x + 13) * sf, (y + 11.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 13) * sf);
        ctx.lineTo((x + 13) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 4) * sf);
        ctx.fill();
      } else if (rotation == "down") {
        ctx.beginPath();
        ctx.moveTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.stroke();




        ctx.fillStyle = "rgba(70, 5, 20, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 4) * sf);
        ctx.lineTo((x + 6) * sf, (y + 4) * sf);
        ctx.lineTo((x + 13.5) * sf, (y + 12) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 21) * sf);
        ctx.lineTo((x + 4) * sf, (y + 6) * sf);
        ctx.lineTo((x + 12) * sf, (y + 13.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12) * sf, (y + 21) * sf);
        ctx.lineTo((x + 21) * sf, (y + 21) * sf);
        ctx.fill();
      } else if (rotation == "left") {
        ctx.beginPath();
        ctx.moveTo(x * sf, y * sf);
        ctx.lineTo((x + 25) * sf, y * sf);
        ctx.lineTo((x + 25) * sf, (y + 25) * sf);
        ctx.stroke();




        ctx.fillStyle = "rgba(70, 5, 20, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 19) * sf, (y + 4) * sf);
        ctx.lineTo((x + 11.5) * sf, (y + 12) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 21) * sf, (y + 6) * sf);
        ctx.lineTo((x + 13) * sf, (y + 13.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12) * sf);
        ctx.lineTo((x + 13) * sf, (y + 21) * sf);
        ctx.lineTo((x + 4) * sf, (y + 21) * sf);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo((x + 25) * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, (y + 25) * sf);
        ctx.lineTo(x * sf, y * sf);
        ctx.stroke();




        ctx.fillStyle = "rgba(70, 5, 20, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 21) * sf);
        ctx.lineTo((x + 6) * sf, (y + 21) * sf);
        ctx.lineTo((x + 13.5) * sf, (y + 13) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 4) * sf);
        ctx.lineTo((x + 4) * sf, (y + 19) * sf);
        ctx.lineTo((x + 12) * sf, (y + 11.5) * sf);
        ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 21) * sf, (y + 13) * sf);
      ctx.lineTo((x + 12) * sf, (y + 4) * sf);
      ctx.lineTo((x + 21) * sf, (y + 4) * sf);
      ctx.fill();
    }
  } else if (type == "smelter output") {
    ctx.fillStyle = "rgba(220, 150, 80, 0.5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgba(110, 75, 40, 0.5)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo(x * sf, y * sf);
    ctx.lineTo((x + 25) * sf, y * sf);
    ctx.lineTo((x + 25) * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.stroke();
      ctx.fillStyle = "rgba(120, 120, 120, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 35, 20, 0.5)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgba(20, 20, 20, 0.5)";
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
  } else if (type == "piercer") {
    if (rotation == "up") {
        ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 23) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 23) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(20, 30, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 8.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 16.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(200, 200, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 230, 255, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 2) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 2) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(100, 130, 230, 0.5)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.stroke();
      } else if (rotation == "down") {
        ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 2) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 2) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(20, 30, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 8.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 20) * sf);
        ctx.lineTo((x + 2) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 16.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 20) * sf);
        ctx.lineTo((x + 23) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(200, 200, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 21) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 2) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 21) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.lineTo((x + 23) * sf, (y + 17) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 230, 255, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 23) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 23) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(100, 130, 230, 0.5)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.stroke();
      } else if (rotation == "left") {
        ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 13) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 13) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(20, 30, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 8.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 5) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 16.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 5) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(200, 200, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 4) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 8) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 230, 255, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 12) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 12) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(100, 130, 230, 0.5)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 12) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 12) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(20, 30, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 8.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 20) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 16.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 20) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgba(200, 200, 255, 0.5)";
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 2) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 21) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 17) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgba(130, 230, 255, 0.5)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 13) * sf, (y + 7.25) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 23) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 13) * sf, (y + 17.75) * sf);
        ctx.lineTo((x + 8) * sf, (y + 12.5) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgba(100, 130, 230, 0.5)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 2) * sf, (y + 12.5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 12.5) * sf);
        ctx.stroke();
      }
  } else if (type == "alpha ray") {
    ctx.fillStyle = "rgba(150, 0, 0, 0.5)";
      var a = 0;
      if (rotation == "up") {
        a = Math.PI * -0.5;
      } else if (rotation == "down") {
        a = Math.PI * 0.5;
      } else if (rotation == "left") {
        a = Math.PI;
      }
      ctx.beginPath();
      ctx.arc((x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 12.5 - Math.sin(a) * 1.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 50, 20, 0.5)";
      ctx.font = (20 * sf) + "px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("α", (x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 16.5 - Math.sin(a) * 1.5) * sf);




      ctx.fillStyle = "rgba(120, 120, 120, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * -0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * -0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * -0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * -0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ////////////////////////////////////////////////////////////////////
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * 0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * 0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * 0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * 0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(200, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 12) * sf, (y + 12.5 + Math.sin(a) * 12) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(250, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 14) * sf, (y + 12.5 + Math.sin(a) * 14) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 90, 50, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 16) * sf, (y + 12.5 + Math.sin(a) * 16) * sf, 1 * sf, 0, Math.PI * 2, false);
      ctx.fill();
  } else if (type == "mosquito") {
      if (rotation == "up") {
        var a = -Math.PI * 0.5;
      } else if (rotation == "down") {
        var a = Math.PI * 0.5;
      } else if (rotation == "left") {
        var a = Math.PI;
      } else {
        var a = 0;
      }
      ctx.fillStyle = "rgba(200, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(50, 50, 50, 0.5)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgba(180, 180, 180, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(80, 80, 80, 0.5)";
      ctx.lineWidth = 1.6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgba(80, 80, 80, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * 
sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 +
 Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.stroke();
  } else if (type == "artillery") {
    ctx.strokeStyle = "rgba(80, 80, 80, 0.5)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 5) * sf);
      ctx.lineTo((x + 25) * sf, (y + 2) * sf);
      ctx.lineTo((x + 47) * sf, (y + 5) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 8) * sf, (y + 37) * sf);
      ctx.lineTo((x + 25) * sf, (y + 30) * sf);
      ctx.lineTo((x + 42) * sf, (y + 37) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgba(100, 100, 100, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 13) * sf, (y + 25) * sf);
      ctx.lineTo((x + 20) * sf, (y + 37) * sf);
      ctx.lineTo((x + 20) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 37) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.lineTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y - 10) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(60, 60, 60, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 20) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 13) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.fillStyle = "rgba(40, 40, 40, 0.5)";
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 4.5 * sf, 2.5 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.fillStyle = "rgba(75, 75, 75, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 18) * sf, (y + 25) * sf);
      ctx.lineTo((x + 32) * sf, (y + 25) * sf);
      ctx.lineTo((x + 27) * sf, (y + 8) * sf);
      ctx.lineTo((x + 23) * sf, (y + 8) * sf);
      ctx.fill();
      //wheels
      ctx.fillStyle = "rgba(130, 50, 0, 0.5)";
      ctx.fillRect((x + 11) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.fillRect((x + 35) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 20, 0, 0.5)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 11) * sf, (y + 13) * sf);
      ctx.lineTo((x + 11) * sf, (y + 29) * sf);
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 15) * sf, (y + 13) * sf);
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 35) * sf, (y + 13) * sf);
      ctx.lineTo((x + 35) * sf, (y + 29) * sf);
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 39) * sf, (y + 13) * sf);
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
  } else if (type == "drill m body") {
    ctx.fillStyle = "rgba(190, 195, 175, 0.5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.fillStyle = "rgba(160, 170, 140, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(40, 40, 40, 0.5)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();




      ctx.lineWidth = 1 * sf;
      ctx.strokeStyle = "rgba(20, 20, 20, 0.5)";
      ctx.beginPath();
      var a = 0;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
      ctx.beginPath();
      var a = Math.PI;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
  } else if (type == "drill m battery") {
    ctx.fillStyle = "rgba(220, 220, 170, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(20, 20, 20, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(80, 20, 20, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(80, 20, 20, 0.5)";
      ctx.lineWidth = 3 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.stroke();
      var a = 0;
      if (rotation == "up") {
        a = Math.PI * -0.5;
      } else if (rotation == "down") {
        a = Math.PI * 0.5;
      } else if (rotation == "left") {
        a = Math.PI;
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13) * sf, (y + 12.5 + Math.sin(a) * 13) * sf);
      ctx.stroke();
  } else if (type == "passive healer") {
    ctx.fillStyle = "rgba(200, 200, 200, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 0, 0, 0.5)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
  } else if (type == "alloy healer") {
    ctx.fillStyle = "rgba(130, 130, 130, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 0, 0, 0.5)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
  } else if (type == "firing array bp") {
      ctx.fillStyle = "rgba(80, 170, 240, 0.5)";
      ctx.fillRect((x + 2) * sf, (y + 2) * sf, 21 * sf, 21 * sf);
      ctx.fillStyle = "rgba(5, 20, 80, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 17.5) * sf, 2.4 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 6) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 19) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(5, 20, 80, 0.5)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 14.5) * sf);
      ctx.lineTo((x + 6) * sf, (y + 20) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 17.5) * sf);
      ctx.lineTo((x + 19) * sf, (y + 20) * sf);
      ctx.lineTo((x + 19) * sf, (y + 14.5) * sf);
      ctx.stroke();

      var a = 0;
      if (rotation == "up") {
        a = Math.PI * -0.5;
      } else if (rotation == "down") {
        a = Math.PI * 0.5;
      } else if (rotation == "left") {
        a = Math.PI;
      }
      
      var s = {x: 12.5, y: 14.5}
      var angles = [a - Math.PI * 0.3, a - Math.PI * 0.15, a, a + Math.PI * 0.15, a + Math.PI * 0.3];

      ctx.fillStyle = "rgb(5, 20, 80, 0.5)";

      for(var gong = 0; gong < angles.length; gong ++) {
        var start = {x: s.x + Math.cos(angles[gong]) * 2.5 + x, y: s.y + Math.sin(angles[gong]) * 2.5 + y};
        var end = {x: s.x + Math.cos(angles[gong]) * 7.5 + x, y: s.y + Math.sin(angles[gong]) * 7.5 + y}
        var a = Math.atan2(end.y - start.y, end.x - start.x);
        var w = 1;
        var b = 3;
        var p = 4;
        ctx.beginPath();
        ctx.moveTo((start.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.lineTo((start.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a) * p) * sf, (end.y + Math.sin(a) * p) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.fill();
      }
  } else if (type == "woodcutter saw") {
    var r = 10;
	  if (rotation == "up") { 
      	var a = Math.PI * -0.5;
	  } else if (rotation == "down") {
	  	var a = Math.PI * 0.5;
	  } else if (rotation == "left") {
		var a = Math.PI;
  	  } else {
	  	var a = 0;
	  }

      ctx.strokeStyle = "rgba(140, 140, 140, 0.5)";
      ctx.lineWidth = r * 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgba(140, 140, 140, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, 0, Math.PI * 2, false);
      ctx.fill();

      ctx.strokeStyle = "rgba(80, 80, 80, 0.5)";
      ctx.lineWidth = r / 6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * r) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * r) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgba(190, 190, 190, 0.5)";
      ctx.lineWidth = r * 0.21 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * (r * 0.72)) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * 0.72 * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * (r * 0.72)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgba(80, 80, 80, 0.5)";
      ctx.beginPath();
      var an = 0
      for(var gong = 0; gong < 6; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.fill();

      ctx.beginPath();
      var an = 0
      for(var gong = 0; gong < 8; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.stroke();

      var spikes = [{x: (x + 12.5 + Math.cos(a + Math.PI * 0.5) * r + Math.cos(a) * (-12.5)), y: (y + 12.5 + Math.sin(a + Math.PI * 0.5) * r + Math.sin(a) * (-12.5)), a: a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a - Math.PI * 0.5) * r + Math.cos(a) * (-12.5)), y: (y + 12.5 + Math.sin(a - Math.PI * 0.5) * r + Math.sin(a) * (-12.5)), a: a - Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a - Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a - Math.PI * 0.5) * r), a: a - Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(a + Math.PI * 0.5) * r), a: a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (5) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (5) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (5) + a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (10) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (10) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (10) + a + Math.PI * 0.5}
      ];

      /*ctx.fillStyle = "rgb(255, 200, 200)";
      ctx.beginPath();
      ctx.arc(spikes[2].x * sf, spikes[2].y * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((spikes[2].x + Math.cos(spikes[2].a) * 30) * sf, (spikes[2].y + Math.sin(spikes[2].a) * 30) * sf, 50 * sf, 0, Math.PI * 2, false);
      ctx.fill();*/
      
      for(var gong = 0; gong < spikes.length; gong ++) {
        ctx.fillStyle = "rgba(130, 130, 130, 0.5)";
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgba(80, 80, 80, 0.5)";
        ctx.lineWidth = r / 6 * sf;
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.stroke();
      }
  } else if (type == "woodcutter body") {
    ctx.fillStyle = "rgba(200, 10, 5, 0.5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.strokeStyle = "rgba(100, 5, 2.5, 0.5)";
      ctx.lineWidth = 1.5 * sf;
	  
      if (rotation == "up") { 
      	var a = Math.PI * -0.5;
	  } else if (rotation == "down") {
	  	var a = Math.PI * 0.5;
	  } else if (rotation == "left") {
		var a = Math.PI;
  	  } else {
	  	var a = 0;
	  }
	  
      var val = Math.sqrt(2);
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgba(160, 160, 160, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * 7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * -7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 3 * sf, 0, Math.PI * 2, false);
      ctx.fill();

      ctx.fillStyle = "rgba(255, 40, 40, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * 7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(40, 255, 40, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgba(40, 255, 40, 0.5)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * -7 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -7 + Math.sin(a + Math.PI * 0.5) * 7) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
  } else if (type == "polluter stack") {
    var a = 0;
      if (rotation == "up") {
        a = Math.PI * -0.5;
      } else if (rotation == "down") {
        a = Math.PI * 0.5;
      } else if (rotation == "left") {
        a = Math.PI;
      }

      var g = ctx.createLinearGradient((x + 12.5 + Math.cos(a) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5) * sf, (x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      g.addColorStop(0, "rgba(150, 0, 0, 0.5)");
      g.addColorStop(0.75, "rgba(50, 0, 0, 0.5)");
      g.addColorStop(1, "rgba(50, 0, 0, 0.5)");
      ctx.fillStyle = g;
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * -0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * -0.5) * 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgba(75, 0, 0, 0.5)";
      ctx.lineWidth = 2.5 * sf;
      var val = Math.sqrt(2) * 0.94;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgba(170, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgba(100, 0, 0, 0.5)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgba(20, 60, 60, 0.5)";
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
  } else if (type == "polluter input") {
      ctx.fillStyle = "rgba(150, 0, 0, 0.5)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      var a = 0;
      if (rotation == "up") {
        a = Math.PI * -0.5;
      } else if (rotation == "down") {
        a = Math.PI * 0.5;
      } else if (rotation == "left") {
        a = Math.PI;
      }

      ctx.strokeStyle = "rgba(75, 0, 0, 0.5)";
      ctx.lineWidth = 2.5 * sf;
      var val = Math.sqrt(2) * 0.94;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgba(75, 0, 0, 0.5)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 7) * sf, (y + 12.5 + Math.sin(a) * 7) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -4 + Math.cos(a + Math.PI * 0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -4 + Math.sin(a + Math.PI * 0.5) * 7) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -4 + Math.cos(a + Math.PI * -0.5) * 7) * sf, (y + 12.5 + Math.sin(a) * -4 + Math.sin(a + Math.PI * -0.5) * 7) * sf);
      ctx.fill();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * -0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * -0.5) * 12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12.5 + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5 + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
      ctx.stroke();
  } else if (type == "perfect main") {
  		  x += 12.5;
		  y += 12.5;
		  var a = 0;
		  if (rotation == "up") {
		  	a = Math.PI * -0.5;
		  } else if (rotation == "down") {
		  	a = Math.PI * 0.5;
		  } else if (rotation == "left") {
		  	a = Math.PI;
		  }
		  ctx.fillStyle = "rgba(14, 123, 22, 0.5)";
		  ctx.lineWidth = 1.5 * sf;
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 1.5) * 12.5) * sf);
		  ctx.fill();
		  
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.fill();
		  
		  //outline:
		  
		  ctx.lineWidth = 1.25 * sf;
		  ctx.strokeStyle = "rgba(0, 0, 40, 0.5)";
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.stroke();
		  
	  	  ctx.fillStyle = "rgba(40, 33, 152, 0.5)";
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 5.6) * sf, (y + Math.sin(a) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + Math.sin(a + Math.PI * 0.5) * 8) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 5.6) * sf, (y + Math.sin(a + Math.PI) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 8) * sf, (y + Math.sin(a + Math.PI * 1.5) * 8) * sf);
		  ctx.fill();
  } else if (type == "force converter") {
	x += 12.5;
	y += 12.5;
  	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	var pes = [
		{x: -2.5, y: -2.5}, {x: -7.5, y: -5.5}, {x: -7.5, y: -9}, {x: -5, y: -12.5}, {x: -7.5, y: -12.5}, {x: -10, y: -10}, {x: -10, y: -5}, {x: -5, y: 0},
		{x: -10, y: 5}, {x: -10, y: 10}, {x: -7.5, y: 12.5}, {x: -5, y: 12.5}, {x: -7.5, y: 9}, {x: -7.5, y: 5.5}, {x: -2.5, y: 2.5},
		{x: 2.5, y: 2.5}, {x: 7.5, y: 5.5}, {x: 7.5, y: 9}, {x: 5, y: 12.5}, {x: 7.5, y: 12.5}, {x: 10, y: 10}, {x: 10, y: 5}, {x: 5, y: 0},
		{x: 10, y: -5}, {x: 10, y: -10}, {x: 7.5, y: -12.5}, {x: 5, y: -12.5}, {x: 7.5, y: -9}, {x: 7.5, y: -5.5}, {x: 2.5, y: -2.5}];
	
	ctx.fillStyle = "rgba(50, 100, 200, 0.6)";
	ctx.beginPath();
	for(var g = 0; g < pes.length; g++) {
		if (g == 0) {
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
		} else {
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
		}
		//ctx.arc((x + pes[g].x) * sf, (y + pes[g].y) * sf, 1 * sf, 0, Math.PI * 2, false);
	}
	ctx.fill();
	
	var sout = 12;
	var sin = 3.5 * Math.sqrt(2);
	
	ctx.fillStyle = "rgba(170, 150, 40, 0.5)";
	ctx.beginPath();
	for(var g = 0; g < 8; g ++) {
		var d = 0;
		if (g % 2 == 0) {
			d = sout;
		} else {
			d = sin;
		}
		if (g == 0) {
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
		} else {
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
		}
	}
	ctx.fill();
	
	var sideoff = -9;
	var long = 8;
	var short = 2.5;
	ctx.fillStyle = "rgba(20, 60, 60, 0.5)";
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
	
	sideoff = 9;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
	
	ctx.fillStyle = "rgba(10, 30, 30, 0.5)";
	sideoff = 0;
	long = 10;
	short = 3.5;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
  } else if (type == "jailbreak focus") {
  	x += 12.5;
	y += 12.5;
	
	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	var colors = ["rgba(180, 180, 180, 0.5)", "rgba(255, 30, 20, 0.5)", "rgba(200, 10, 50, 0.5)", "rgba(150, 0, 60, 0.5)", "rgba(220, 30, 10, 0.5)", "rgba(255, 80, 50, 0.5)", "rgba(185, 15, 30, 0.5)"];
	var shapes = [
		[{x: 4, y: 10}, {x: 5, y: 12.5}, {x: -5, y: 12.5}, {x: -4, y: 10}],
		[{x: 0, y: -11.5}, {x: -10, y: 0}, {x: -4, y: -1}, {x: 0, y: -3.5}],
		[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: -1}, {x: 0, y: -3.5}],
		[{x: 4, y: -1}, {x: 10, y: 0}, {x: 4, y: 10}, {x: 0, y: 5}],
		[{x: -4, y: -1}, {x: -10, y: 0}, {x: -4, y: 10}, {x: 0, y: 5}],
		[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}],
		[{x: 0, y: 5}, {x: 4, y: 10}, {x: -4, y: 10}]];
	
	var outlines = [[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: 10}, {x: -4, y: 10}, {x: -10, y: 0}, {x: 0, y: -11.5}, {x: 10, y: 0}],
		[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}, {x: 0, y: -3.5}, {x: 4, y: -1}],
		[{x: 0, y: -11.5}, {x: 0, y: -3.5}],
		[{x: 4, y: -1}, {x: 10, y: 0}],
		[{x: 0, y: 5}, {x: 4, y: 10}],
		[{x: 0, y: 5}, {x: -4, y: 10}],
		[{x: -4, y: -1}, {x: -10, y: 0}],
		[{x: 4, y: 10}, {x: 5, y: 12.5}],
		[{x: -4, y: 10}, {x: -5, y: 12.5}]];
	
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	for(var l = 0; l < outlines.length; l++) {
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgba(100, 5, 5)";
		ctx.beginPath();
		for(var g = 0; g < outlines[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			}
		}
		ctx.stroke();
	}
  } else if (type == "jailbreak body") {
  	x += 12.5;
	y += 12.5;
	
  	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	var colors = ["rgba(170, 170, 170, 0.5)", "rgba(170, 25, 25, 0.5)"];
	var shapes = [
		[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}, {x: -12.5, y: -5}, {x: -5, y: -5}, {x: -5, y: -12.5}],
		[{x: 1.5, y: -12.5}, {x: 1.5, y: 1.5}, {x: -12.5, y: 1.5}, {x: -12.5, y: -1.5}, {x: -1.5, y: -1.5}, {x: -1.5, y: -12.5}]];
	
	var outlines = [
		[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}],
		[{x: -5, y: -12.5}, {x: -5, y: -5}, {x: -12.5, y: -5}]];
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	for(var l = 0; l < outlines.length; l++) {
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgba(100, 5, 5, 0.5)";
		ctx.beginPath();
		for(var g = 0; g < outlines[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			}
		}
		ctx.stroke();
	}
	
	ctx.fillStyle = "rgba(140, 0, 40, 0.5)";
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 4 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 2.5 * sf, a + Math.PI * 1.5, a + Math.PI * 0.5, true);
	ctx.fill();
	
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 4 * sf, a, a + Math.PI, true);
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 2.5 * sf, a + Math.PI, a, false);
	ctx.fill();
	
	
	ctx.strokeStyle = "rgba(90, 10, 25, 0.5)";
	ctx.lineWidth = 2 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
	ctx.stroke();
	
	ctx.strokeStyle = "rgba(200, 30, 60, 0.5)";
	ctx.lineWidth = 1 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
	ctx.stroke();
	
	
	ctx.strokeStyle = "rgba(90, 80, 15, 0.5)";
	ctx.lineWidth = 2 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.stroke();
	
	ctx.strokeStyle = "rgba(200, 180, 40, 0.5)";
	ctx.lineWidth = 1 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.stroke();
  } else if (type == "jailbreak generator") {
	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	x += 12.5;
	y += 12.5;
	
	ctx.strokeStyle = "rgba(60, 60, 60, 0.5)";
	ctx.lineWidth = 10 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * 10) * sf, (y + Math.sin(a + Math.PI * 0.5) * 10) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
	ctx.stroke();
	
	ctx.fillStyle = "rgba(60, 60, 60, 0.5)";
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 11.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 11.5) * sf, 5 * sf, 0, Math.PI * 2, false);
	ctx.fill();
	
	ctx.fillStyle = "rgba(220, 220, 220, 0.5)";
	ctx.beginPath();
	ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
	ctx.fill();
	
	ctx.strokeStyle = "rgba(20, 20, 20, 0.5)";
	ctx.lineWidth = 1.5 * sf;
	ctx.beginPath();
	ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
	ctx.stroke();
	
	ctx.fillStyle = "rgba(35, 35, 35, 0.5)";
	var ta = Math.PI * (1/6) + a + Math.PI * 0.5;
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.beginPath();
		ctx.arc((x + Math.cos(ta) * 6.5) * sf, (y + Math.sin(ta) * 6.5) * sf, 2 * sf, 0, Math.PI * 2, false);
		ctx.fill();
		ta += Math.PI * (-1/3);
	}
	
	ctx.beginPath();
	ctx.moveTo(x * sf, y * sf);
	ctx.arc(x * sf, y * sf, 11.5 * sf, (a + Math.PI * (1 - 1/16)), (a + Math.PI * (1 + 1/8)), false);
	ctx.fill();
  } else if (type == "sand gatherer") {
  	x += 12.5;
	y += 12.5;
	
	ctx.strokeStyle = "rgba(150, 150, 120, 0.5)";
	ctx.lineWidth = 2 * sf;
	
	ctx.beginPath();
	ctx.moveTo((x - 10) * sf, (y - 5) * sf);
	ctx.lineTo((x + 10) * sf, (y - 5) * sf);
	ctx.stroke();
	
	ctx.lineWidth = 1.5 * sf;
	
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.beginPath();
		ctx.moveTo((x - 7.5 + gilb * 3.75) * sf, (y - 5) * sf);
		ctx.lineTo((x - 7.5 + gilb * 3.75) * sf, (y - 1.5) * sf);
		ctx.stroke();
	}
	
	var points = [{x: 11, y: -10}, {x: 11, y: 7.5}, {x: 6, y: 11}, {x: -6, y: 11}, {x: -11, y: 7.5}, {x: -11, y: -10}, {x: -5, y: -10}, {x: -5, y: -6}, {x: -9, y: -6}, {x: -9, y: 2.5}, {x: -7.5, y: 6.5}, {x: 7.5, y: 6.5}, {x: 9, y: 2.5}, {x: 9, y: -6}, {x: 5, y: -6}, {x: 5, y: -10}];
	
	ctx.fillStyle = "rgba(150, 150, 90, 0.5)";
	
	ctx.beginPath();
	for(var gilb = 0; gilb < points.length; gilb ++) {
		if (gilb == 0) {
			ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		} else {
			ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		}
	}
	ctx.fill();
	
	ctx.strokeStyle = "rgba(50, 35, 20, 0.5)";
	ctx.lineWidth = 1 * sf;
	
	ctx.beginPath();
	for(var gilb = 0; gilb < points.length; gilb ++) {
		if (gilb == 0) {
			ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		} else {
			ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		}
	}
	ctx.lineTo((x + points[0].x) * sf, (y + points[0].y) * sf);
	ctx.lineTo((x + points[1].x) * sf, (y + points[1].y) * sf);
	ctx.stroke();
  } else if (type == "refractor") {
  	x += 12.5;
	y += 12.5;
	
	var colors = ["rgba(120, 120, 120, 0.5)", "rgba(60, 60, 60, 0.5)", "rgba(80, 80, 80, 0.5)", "rgba(100, 100, 100, 0.5)"];
	
	var points = [[{x: 4, y: -5}, {x: 7.5, y: 0}, {x: 4, y: 5}, {x: -4, y: 5}, {x: -7.5, y: 0}, {x: -4, y: -5}],
		[{x: 7.5, y: 0}, {x: 7.5, y: 5.5}, {x: 4, y: 10.5}, {x: 4, y: 5}],
		[{x: 4, y: 10.5}, {x: -4, y: 10.5}, {x: -4, y: 5}, {x: 4, y: 5}],
		[{x: -7.5, y: 0}, {x: -7.5, y: 5.5}, {x: -4, y: 10.5}, {x: -4, y: 5}]];
	
	ctx.lineWidth = 1.25 * sf;
	ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
	ctx.lineJoin = "bevel";
	
	for(var bilb = 0; bilb < points.length; bilb ++) {
		ctx.fillStyle = colors[bilb];
		
		ctx.beginPath();
		for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
			if (gilb == 0) {
				ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			} else {
				ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			}
		}
		ctx.fill();
		
		ctx.beginPath();
		for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
			if (gilb == 0) {
				ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			} else {
				ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			}
		}
		ctx.lineTo((x + points[bilb][0].x) * sf, (y + points[bilb][0].y) * sf);
		ctx.lineTo((x + points[bilb][1].x) * sf, (y + points[bilb][1].y) * sf);
		ctx.stroke();
	}
	
	ctx.lineJoin = "miter";
  } else if (type == "director") {
  	x += 12.5;
	y += 12.5;
	
	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
	ctx.lineWidth = 9 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI) * 12) * sf, (y + Math.sin(a + Math.PI) * 12) * sf);
	ctx.lineTo((x + Math.cos(a) * 12) * sf, (y + Math.sin(a) * 12) * sf);
	ctx.stroke();
	
	ctx.lineWidth = 8 * sf;
	ctx.beginPath();
	ctx.moveTo((x - 9) * sf, (y - 9) * sf);
	ctx.lineTo((x + 9) * sf, (y + 9) * sf);
	ctx.moveTo((x + 9) * sf, (y - 9) * sf);
	ctx.lineTo((x - 9) * sf, (y + 9) * sf);
	ctx.stroke();
	
	ctx.strokeStyle = "rgba(180, 180, 180, 0.5)";
	ctx.lineWidth = 7 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI) * 11) * sf, (y + Math.sin(a + Math.PI) * 11) * sf);
	ctx.lineTo((x + Math.cos(a) * 11) * sf, (y + Math.sin(a) * 11) * sf);
	ctx.stroke();
	
	ctx.strokeStyle = "rgba(80, 80, 80, 0.5)";
	ctx.lineWidth = 6 * sf;
	ctx.beginPath();
	ctx.moveTo((x - 9) * sf, (y - 9) * sf);
	ctx.lineTo((x + 9) * sf, (y + 9) * sf);
	ctx.moveTo((x + 9) * sf, (y - 9) * sf);
	ctx.lineTo((x - 9) * sf, (y + 9) * sf);
	ctx.stroke();
  } else if (type == "pillar") {
  	x += 12.5;
	y += 12.5;
	 
	var a = Math.PI * -0.5;
	
	var colors = ["rgba(60, 0, 0, 0.5)"];
	var shapes = [[{x: -10, y: -12.5}, {x: 10, y: -12.5}, {x: 6.5, y: -7.5}, {x: 6.5, y: 7.5}, {x: 10, y: 12.5}, {x: -10, y: 12.5}, {x: -6.5, y: 7.5}, {x: -6.5, y: -7.5}]];
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	var w = 0.6;
	
	var t = 20 / 6;
	
	var v = 13 / 6;
	
	var b = Math.PI * 0.125;
	
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.fillStyle = "rgba(" + (200 + 40 * (1 - Math.sin(b)) - Math.abs(2 - gilb) * (40 + 40 * (1 - Math.sin(b)))) + ", " + (60 + Math.abs(2 - gilb) * -20) + ", 10, 0.5)";
		ctx.beginPath();
		ctx.moveTo((x - 10 + t * (gilb + 1) + w) * sf, (y - 12.5) * sf);
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y - 7.5) * sf);
		b += Math.PI * 0.16;
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y + 7.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) + w) * sf, (y + 12.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y + 12.5) * sf);
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y + 7.5) * sf);
		b += Math.PI * 0.16;
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y - 7.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y - 12.5) * sf);
		ctx.fill();
		
		b += Math.PI * 0.16;
	}
  }
};




var initialize = function() {
	//music
	musicHandler.switchMusic(music.shipment2);
	
	if (devMode) {
  		p1.shopPool = listOfPieces;
  		p1.scrap = 9999;
		
		p2.shopPool = listOfPieces;
  		p2.scrap = 9999;
	}
	console.log(userPlayer);
	
	p1.t1pool.eco = [...gameSettings.tier1Econ];
	p1.t1pool.weapon = [...gameSettings.tier1Weapon];
	
	p1.t2pool.eco = [...gameSettings.tier2Econ];
	p1.t2pool.weapon = [...gameSettings.tier2Weapon];
	
	p2.t1pool.eco = [...gameSettings.tier1Econ];
	p2.t1pool.weapon = [...gameSettings.tier1Weapon];
	
	p2.t2pool.eco = [...gameSettings.tier2Econ];
	p2.t2pool.weapon = [...gameSettings.tier2Weapon];
	
	startingOptions = [];
	
	console.log(p1);
	
	if (gameSettings.hasStartingOptions) {
		if (!isMultiplayer || userPlayer != 2) {
			isPicking = true;
		}
		
		if (gameSettings.startingOptions.smelterSwap) {
			startingOptions.push({name: "generator swap", picked: false, description: "Remove generator from your shop pool. Gain a smelter to your inventory.", costs: []});
		}
		
		if (gameSettings.startingOptions.combatSwap) {
			startingOptions.push({name: "combat base", picked: false, description: "You can no longer sell items at your base. Gain 8 scrap per damage when hitting your opponent's pieces, and gain 20 scrap per damage when hitting your opponent's base.", costs: []});
		}
		
		if (gameSettings.startingOptions.earlyLogistics) {
			startingOptions.push({name: "early logistics", picked: false, description: "Lose 2 starting pipes in exchange for 1 jumper.", costs: [{item: "pipe", amount: 2}]});
		}
		
		if (gameSettings.startingOptions.earlyLogistics) {
			startingOptions.push({name: "pillar swap", picked: false, description: "Lose ALL starting pieces in exchange for 1 pillar.", costs: [{item: "pipe", amount: 3}, {item: "generator", amount: 1}]});
		}
	}
	
	console.log("isMultiplayer: " + isMultiplayer + ", userPlayer: " + userPlayer);
	
	if (isMultiplayer && userPlayer == 1) {
		console.log("sent");
		send_action("setGameSettings", gameSettings);
	}
	
	platforms = [];
	
  var base = new platform(8, 3, 8, 8, "main", {costMaps: [{name: "logistics", tiles: [12, 10, 5, 2, 0, 0, 0, 0]}, {name: "production", tiles: [20, 16, 10, 8, 5, 0, 0, 0]}, {name: "expensive", tiles: [50, 40, 30, 20, 10, 0, 0, 0]}], banMaps: [{name: "standard", tiles: [{x: 3, y: 1}, {x: 4, y: 2}, {x: 5, y: 2}, {x: 6, y: 1}]}, {name: "restrictive", tiles: [{x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 1}, {x: 6, y: 1}, {x: 7, y: 1}, {x: 8, y: 1}, {x: 3, y: 2}, {x: 4, y: 2}, {x: 5, y: 2}, {x: 6, y: 2}, {x: 4, y: 3}, {x: 5, y: 3}]}, {name: "heavily restrictive", tiles: [{x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 1}, {x: 6, y: 1}, {x: 7, y: 1}, {x: 8, y: 1}, {x: 1, y: 2}, {x: 2, y: 2}, {x: 3, y: 2}, {x: 4, y: 2}, {x: 5, y: 2}, {x: 6, y: 2}, {x: 7, y: 2}, {x: 8, y: 2}, {x: 2, y: 3}, {x: 3, y: 3}, {x: 4, y: 3}, {x: 5, y: 3}, {x: 6, y: 3}, {x: 7, y: 3}]}]});
  var grid = base.grid
  platforms.push(base);
  //p1 base
  grid[4][7] = new piece(13, 11, "p1 base", 1, "up", 1, "main");
  grid[3][7] = new piece(12, 11, "p1 base storage", 1, "up", 1, "main");
  //p2 base
  grid[3][0] = new piece(12, 4, "p2 base", 1, "up", 2, "main");
  grid[3][0] = new piece(12, 4, "p2 base", 1, "up", 2, "main");
  grid[4][0] = new piece(13, 4, "p2 base storage", 1, "up", 2, "main");
  //grid[3][7].inventory = ["wood", "stone", "gold", "alloy", "energy"]



  for(var i = 0; i < 5; i++) {
    var x = ran(7);
    var y = ran(4) + 2;
    console.log(platforms[0].grid[x][y])
    if (!platforms[0].grid[x][y]) {
      if (i % 2 == 1) {
		if (isMultiplayer) {
			if (userPlayer == 1) {
				grid[x][y] = new piece(x + 9, y + 4, "tree", 1, "up", "resource", "main");
				
				send_action("spawn", {x: x + 9, y: y + 4, type: "tree", variant: 1, direction: "up", player: "resource", board: "main"});
			}
		} else {
        	grid[x][y] = new piece(x + 9, y + 4, "tree", 1, "up", "resource", "main");
		}
      } else {
		if (isMultiplayer) {
			if (userPlayer == 1) {
				grid[x][y] = new piece(x + 9, y + 4, "rock", 1, "up", "resource", "main");
				
				send_action("spawn", {x: x + 9, y: y + 4, type: "rock", variant: 1, direction: "up", player: "resource", board: "main"});
			}
		} else {
        	grid[x][y] = new piece(x + 9, y + 4, "rock", 1, "up", "resource", "main");
		}
      }
    }
  }
  /*for(var i = 0; i < 8; i++) {
    for(var j = 0; j < 8; j++) {
      if (ran(2) == 1) {
        platforms[0].under[i][j] = new under(i + 9, j + 4, "pipework", 1, "main");
      }
    }
  }*/
};


var sheetReference = [{item: "pipe", sheet: "pipe"}, {item: "chest", sheet: "production"}, {item: "generator", sheet: "production"}, {item: "harvester", sheet: "production"}, {item: "devastator", sheet: "production"}, {item: "appraiser", sheet: "production"}, {item: "chipper", sheet: "production"}, {item: "woodcutter", sheet: "production", mod: 2}, {item: "cannon", sheet: "pipe"}];

var getCostAtPoint = function(item, x, y, platform, player) {
  var temp = {cost: 0, time: 0}

  var usingPlat = false;

  if (platform.tiles) {
    usingPlat = true;
  }
  var sheet = 0;

  var mod = 1;
  if (usingPlat) {
  if (player == 1) {
    sheet = platform.tiles.p1;
  } else {
    sheet = platform.tiles.p2;
  }
  } else {
    if (player == 1) {
      sheet = p1.tilemap;
    } else {
      sheet = p2.tilemap;
    }
  }
  for(var goob = 0; goob < sheetReference.length; goob ++) {
    if (sheetReference[goob].item == item) {
      if (sheetReference[goob].sheet == "pipe") {
        temp.cost += sheet.pipe.cost[x][y];
      } else if (sheetReference[goob].sheet == "production") {
        temp.cost += sheet.production.cost[x][y];
      }
    }
  }
  return temp;
};




var mode = "none";
var page = 1;
var itemSelected = 1;
var rot = "up";




var variants = [
	{name: "pipe", contents: ["straight", "lturn", "rturn", "2meetcenter", "2meetl", "2meetr", "3meet", "end"]}
];
var returnVariant = function(name) {
  for(var dp = 0; dp < variants.length; dp ++) {
    if (variants[dp].name == name) {
      return(variants[dp].contents);
    }
  }
  return(false);
};




var compositeSets = [
  {name: "drill s", tiles: {
    up: [{name: "drill s head", position: {x: 0, y: 0}, rotation: "up"}, {name: "drill s body", position: {x: 0, y: 1}, rotation: "up"}],
    down: [{name: "drill s head", position: {x: 0, y: 0}, rotation: "down"}, {name: "drill s body", position: {x: 0, y: -1}, rotation: "down"}],
    left: [{name: "drill s head", position: {x: 0, y: 0}, rotation: "left"}, {name: "drill s body", position: {x: 1, y: 0}, rotation: "left"}],
    right: [{name: "drill s head", position: {x: 0, y: 0}, rotation: "right"}, {name: "drill s body", position: {x: -1, y: 0}, rotation: "right"}]
  }, isNonCentered: false},
  {name: "smelter", tiles: {
    up: [{name: "smelter info", position: {x: 0, y: 0}, rotation: "up"}, {name: "smelter input", position: {x: 0, y: -1}, rotation: "left"}, {name: "smelter input", position: {x: -1, y: 0}, rotation: "right"}, {name: "smelter output", position: {x: -1, y: -1}, rotation: "down"}],
    down: [{name: "smelter info", position: {x: 0, y: 0}, rotation: "down"}, {name: "smelter input", position: {x: 1, y: 0}, rotation: "left"}, {name: "smelter input", position: {x: 0, y: 1}, rotation: "right"}, {name: "smelter output", position: {x: 1, y: 1}, rotation: "up"}],
    left: [{name: "smelter info", position: {x: 0, y: 0}, rotation: "left"}, {name: "smelter input", position: {x: -1, y: 0}, rotation: "down"}, {name: "smelter input", position: {x: 0, y: 1}, rotation: "up"}, {name: "smelter output", position: {x: -1, y: 1}, rotation: "right"}],
    right: [{name: "smelter info", position: {x: 0, y: 0}, rotation: "right"}, {name: "smelter input", position: {x: 1, y: 0}, rotation: "up"}, {name: "smelter input", position: {x: 0, y: -1}, rotation: "down"}, {name: "smelter output", position: {x: 1, y: -1}, rotation: "left"}]
  }, isNonCentered: false},
  {name: "drill m", tiles: {
    up: [{name: "drill m battery", position: {x: 0, y: -1}, rotation: "down"}, {name: "drill m battery", position: {x: 1, y: 0}, rotation: "left"}, {name: "drill m body", position: {x: 0, y: 0}, rotation: "up"}],
    down: [{name: "drill m battery", position: {x: 0, y: 1}, rotation: "up"}, {name: "drill m battery", position: {x: -1, y: 0}, rotation: "right"}, {name: "drill m body", position: {x: 0, y: 0}, rotation: "down"}],
    left: [{name: "drill m battery", position: {x: 0, y: -1}, rotation: "down"}, {name: "drill m battery", position: {x: -1, y: 0}, rotation: "right"}, {name: "drill m body", position: {x: 0, y: 0}, rotation: "left"}],
    right: [{name: "drill m battery", position: {x: 0, y: 1}, rotation: "up"}, {name: "drill m battery", position: {x: 1, y: 0}, rotation: "left"}, {name: "drill m body", position: {x: 0, y: 0}, rotation: "right"}],
  }, isNonCentered: false},
  {name: "artillery", tiles: {
    up: [{name: "artillery", position: {x: 0, y: 0}, rotation: "up"}, {name: "artillery pointer cardinal", position: {x: 1, y: 0}, rotation: "left"}, {name: "artillery pointer cardinal", position: {x: 0, y: 1}, rotation: "up"}, {name: "artillery pointer diagonal", position: {x: 1, y: 1}, rotation: "up"}],
    down: [{name: "artillery", position: {x: 0, y: 0}, rotation: "up"}, {name: "artillery pointer cardinal", position: {x: 1, y: 0}, rotation: "left"}, {name: "artillery pointer cardinal", position: {x: 0, y: 1}, rotation: "up"}, {name: "artillery pointer diagonal", position: {x: 1, y: 1}, rotation: "up"}],
    left: [{name: "artillery", position: {x: 0, y: 0}, rotation: "up"}, {name: "artillery pointer cardinal", position: {x: 1, y: 0}, rotation: "left"}, {name: "artillery pointer cardinal", position: {x: 0, y: 1}, rotation: "up"}, {name: "artillery pointer diagonal", position: {x: 1, y: 1}, rotation: "up"}],
    right: [{name: "artillery", position: {x: 0, y: 0}, rotation: "up"}, {name: "artillery pointer cardinal", position: {x: 1, y: 0}, rotation: "left"}, {name: "artillery pointer cardinal", position: {x: 0, y: 1}, rotation: "up"}, {name: "artillery pointer diagonal", position: {x: 1, y: 1}, rotation: "up"}]
  }, isNonCentered: true},
  {name: "woodcutter", tiles: {
    up: [{name: "woodcutter body", position: {x: 0, y: 0}, rotation: "up"}, {name: "woodcutter saw", position: {x: 0, y: -1}, rotation: "up"}],
    down: [{name: "woodcutter body", position: {x: 0, y: 0}, rotation: "down"}, {name: "woodcutter saw", position: {x: 0, y: 1}, rotation: "down"}],
    left: [{name: "woodcutter body", position: {x: 0, y: 0}, rotation: "left"}, {name: "woodcutter saw", position: {x: -1, y: 0}, rotation: "left"}],
    right: [{name: "woodcutter body", position: {x: 0, y: 0}, rotation: "right"}, {name: "woodcutter saw", position: {x: 1, y: 0}, rotation: "right"}]
  }},
  {name: "polluter", tiles: {
    up: [{name: "polluter input", position: {x: 0, y: 0}, rotation: "up"}, {name: "polluter stack", position: {x: 0, y: -1}, rotation: "down"}],
    down: [{name: "polluter input", position: {x: 0, y: 0}, rotation: "down"}, {name: "polluter stack", position: {x: 0, y: 1}, rotation: "up"}],
    left: [{name: "polluter input", position: {x: 0, y: 0}, rotation: "left"}, {name: "polluter stack", position: {x: -1, y: 0}, rotation: "right"}],
    right: [{name: "polluter input", position: {x: 0, y: 0}, rotation: "right"}, {name: "polluter stack", position: {x: 1, y: 0}, rotation: "left"}]
  }},
  {name: "perfect", tiles: {
  	up: [{name: "perfect main", position: {x: 0, y: 0}, rotation: "up"}, {name: "perfect pointer", position: {x: 1, y: 0}, rotation: "left"}, {name: "perfect pointer", position: {x: -1, y: 0}, rotation: "right"}],
	down: [{name: "perfect main", position: {x: 0, y: 0}, rotation: "down"}, {name: "perfect pointer", position: {x: 1, y: 0}, rotation: "left"}, {name: "perfect pointer", position: {x: -1, y: 0}, rotation: "right"}],
	left: [{name: "perfect main", position: {x: 0, y: 0}, rotation: "left"}, {name: "perfect pointer", position: {x: 0, y: 1}, rotation: "up"}, {name: "perfect pointer", position: {x: 0, y: -1}, rotation: "down"}],
	right: [{name: "perfect main", position: {x: 0, y: 0}, rotation: "right"}, {name: "perfect pointer", position: {x: 0, y: 1}, rotation: "up"}, {name: "perfect pointer", position: {x: 0, y: -1}, rotation: "down"}]
  }},
  {name: "jailbreak", tiles: {
	  up: [{name: "jailbreak focus", position: {x: 0, y: -1}, rotation: "up"}, {name: "jailbreak body", position: {x: 0, y: 0}, rotation: "up"}, {name: "jailbreak generator", position: {x: -1, y: 0}, rotation: "up"}],
	  down: [{name: "jailbreak focus", position: {x: 0, y: 1}, rotation: "down"}, {name: "jailbreak body", position: {x: 0, y: 0}, rotation: "down"}, {name: "jailbreak generator", position: {x: 1, y: 0}, rotation: "down"}],
	  left: [{name: "jailbreak focus", position: {x: -1, y: 0}, rotation: "left"}, {name: "jailbreak body", position: {x: 0, y: 0}, rotation: "left"}, {name: "jailbreak generator", position: {x: 0, y: 1}, rotation: "left"}],
	  right: [{name: "jailbreak focus", position: {x: 1, y: 0}, rotation: "right"}, {name: "jailbreak body", position: {x: 0, y: 0}, rotation: "right"}, {name: "jailbreak generator", position: {x: 0, y: -1}, rotation: "right"}],
  }}
];




var returnCompositeSet = function(name) {
  for(var dc = 0; dc < compositeSets.length; dc ++) {
    if (compositeSets[dc].name == name.item) {
      return(compositeSets[dc]);
    }
  }
  return(false);
}




var currentItems = 0;
var currentVariant = 1;

var pieceTileMap = [{piece: "pipe", costMap: "logistics", banMap: "standard"}];

var place_phase = function() {
	
  if (activePlayer == 1) {
    currentItems = p1.items;
  } else {
    currentItems = p2.items;
  }
  for(var i = 0; i < currentItems.length; i++) {
    if (currentItems[i].amount <= 0) {
      currentItems.splice(i, 1);
    }
  }
	var pages = Math.ceil(currentItems.length / 6)
  //flip we gonna have to do pages :c
  ctx.fillStyle = "rgb(30, 100, 150)"
  ctx.fillRect(155 * sf, 400 * sf, 330 * sf, 85 * sf)
  
  ctx.fillStyle = "rgb(40, 70, 70)"
  //go left button
  ctx.fillRect(160 * sf, 405 * sf, 40 * sf, 75 * sf)
  //go right button
  ctx.fillRect(440 * sf, 405 * sf, 40 * sf, 75 * sf)
  
  //page info backdrop
  ctx.fillRect(205 * sf, 450 * sf, 110 * sf, 30 * sf)
  //part info backdrop
  ctx.fillRect(325 * sf, 450 * sf, 110 * sf, 30 * sf)
  
  ctx.fillStyle = "rgb(0, 20, 20)"
  //left arrow
  ctx.beginPath()
  ctx.moveTo(190 * sf, 410 * sf)
  ctx.lineTo(165 * sf, 442.5 * sf)
  ctx.lineTo(190 * sf, 475 * sf)
  ctx.fill()
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 1
  if (mouseInside(160 * sf, 405 * sf, 40 * sf, 75 * sf)) {
  	ctx.lineWidth = 3
    if (md) {
    	md = false
      if (page > 1) {
      	page --;
      }
    }
  }
  ctx.strokeRect(160 * sf, 405 * sf, 40 * sf, 75 * sf)
  
  //right arrow
  ctx.beginPath()
  ctx.moveTo(450 * sf, 410 * sf)
  ctx.lineTo(475 * sf, 442.5 * sf)
  ctx.lineTo(450 * sf, 475 * sf)
  ctx.fill()
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 1;
  if (mouseInside(440 * sf, 405 * sf, 40 * sf, 75 * sf)) {
  	ctx.lineWidth = 3;
    if (md) {
    	md = false;
    	if (page < pages) {
      	page ++
      }
    }
  }
  ctx.strokeRect(440 * sf, 405 * sf, 40 * sf, 75 * sf)
  
  //x button
 	ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
  	ctx.lineWidth = 3 * sf
    if (md) {
    	mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  




  for(var i = 0; i < 6; i++) {
    var index = ((page - 1) * 6) + i;
    if (index < currentItems.length) {
      ctx.fillStyle = "rgb(200, 200, 200)"
  	  ctx.fillRect((205 + i * 39) * sf, 410 * sf, 35 * sf, 35 * sf)
      if ((index + 1) == itemSelected) {
     	  ctx.strokeStyle = "rgb(200, 255, 20)"
        ctx.lineWidth = 3 * sf;
        ctx.strokeRect((205 + i * 39) * sf, 410 * sf, 35 * sf, 35 * sf)
		selectedType = currentItems[itemSelected - 1].item;
      }
      if (mouseInside((205 + i * 39) * sf, 410 * sf, 35 * sf, 35 * sf) && md) {
      	md = false
        itemSelected = i + 1 + (page - 1) * 6
      }
      if ((currentItems.length - 1) >= index) {
     	  drawIcon(currentItems[index].item, (222.5 + i * 39), 427.5);
        if ((index + 1) == itemSelected) {
         	ctx.font = (18 * sf) + "px Courier New";
          ctx.fillStyle = "rgb(200, 255, 255)"
          ctx.textAlign = "left"
          ctx.fillText(currentItems[index].item + ": " + currentItems[index].amount, 330 * sf, 468 * sf)
        }
      }
    } else {
      ctx.fillStyle = "rgb(70, 70, 70)"
  	  ctx.fillRect((205 + i * 39) * sf, 410 * sf, 35 * sf, 35 * sf)
    }
  }
  
  //text on thingy
  ctx.font = (18 * sf) + "px Courier New"
  ctx.fillStyle = "rgb(200, 255, 255)"
  ctx.textAlign = "left"
  ctx.fillText("Page: " + page, 210 * sf, 468 * sf)
  
  //functionality




  if (itemSelected >= currentItems.length) {
    itemSelected = currentItems.length;
  }
  if (itemSelected == 0) {
    itemSelected = "none";
  }
 	if (itemSelected != "none" && currentItems[itemSelected - 1].item != undefined && currentItems[itemSelected - 1].item != "none" && mouseInside(0, 0, 500 * sf, 350 * sf)) {
    var comp = returnCompositeSet(currentItems[itemSelected - 1]);
    if (tPress) {
    	tPress = false;
  		var f = 0;
      for(var i = 0; i < variants.length; i++) {
      	if (variants[i].name == currentItems[itemSelected - 1].item) {
        	f = i;
        }
      }
      var v = variants[f].contents;
      if (currentVariant >= v.length) {
      	currentVariant = 1;
      } else {
      	currentVariant ++;
      }
  	}
  	var x = Math.floor(mx / (25 * sf))
    var y = Math.floor(my / (25 * sf))
    var curPlayer = 0;
    if (activePlayer == 1) {
      curPlayer = p1;
    } else {
      curPlayer = p2;
    }
	
    if (comp == false) {
      var index = accessPoint(x + 1, y + 1, "main")
      if (index == 0 && index != null) {
		var p = getCoordsOnPlatform(x, y);
		
		var cost = p.platform.returnCostAtPoint(p.x + 1, p.y + 1, currentItems[itemSelected - 1].item);
        if (cost != undefined && cost != "banned") {
    	  ghost(x * 25, y * 25, currentItems[itemSelected - 1].item, currentVariant, rot)
          ctx.fillStyle = "rgb(40, 100, 180)";
          ctx.fillRect(mx, my, 100 * sf, 22 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (16 * sf) + "px Courier New";
          ctx.textAlign = "left";
          ctx.fillText("cost: " + cost, mx + 5 * sf, my + 10 * sf);
	        if (md) {
	          if (currentItems[itemSelected - 1].amount > 0) {
	            if (curPlayer.scrap >= cost) {
	              curPlayer.scrap -= cost;
	        	    md = false;
	              var selectedPlatform = getPlatform(x, y)
	              var px = getCoordsOnPlatform(x, y).x;
	              var py = getCoordsOnPlatform(x, y).y;
	     		  selectedPlatform.grid[px][py] = new piece(x + 1, y + 1, currentItems[itemSelected - 1].item, currentVariant, rot, activePlayer, "main");
	              if (isMultiplayer) {
				  	send_action("place", {x: x + 1, y: y + 1, type: currentItems[itemSelected - 1].item, variant: currentVariant, direction: rot, player: activePlayer, board: "main"});
				  }
					currentItems[itemSelected - 1].amount --;
	            }
	          }
	        }
		}
      }
    } else {
      var offset = 0;
      if (comp.isNonCentered) {
        var x = Math.floor((mx - 12.5 * sf) / (25 * sf))
        var y = Math.floor((my - 12.5 * sf) / (25 * sf))
        offset = 0;
      }
      var works = true;
      var tiles = 0;
      if (rot == "up") {
        tiles = comp.tiles.up;
      } else if (rot == "down") {
        tiles = comp.tiles.down;
      } else if (rot == "left") {
        tiles = comp.tiles.left;
      } else {
        tiles = comp.tiles.right;
      }
	  
	  var c = 0;
	  
      for(var i = 0; i < tiles.length; i++) {
		
		
		var p = getCoordsOnPlatform(x + tiles[i].position.x, y + tiles[i].position.y);
		  
		if (p) {
			var cost = p.platform.returnCostAtPoint(p.x + 1, p.y + 1, currentItems[itemSelected - 1].item);
		}
		if (cost != "banned" && c != "banned") {
			c += cost;
		} else {
			c = "banned";
		}
		
        var index = accessPoint(x + tiles[i].position.x + 1, y + tiles[i].position.y + 1, "main");
        if (md) {
          console.log(index);
        }
        if (index != 0 || index == null) {
          works = false;
        }
      }
      if (works && c != "banned") {
          ctx.fillStyle = "rgb(40, 100, 180)";
          ctx.fillRect(mx, my, 100 * sf, 22 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (16 * sf) + "px Courier New";
          ctx.textAlign = "left";
          ctx.fillText("cost: " + c, mx + 5 * sf, my + 10 * sf);
        for(var i = 0; i < tiles.length; i++) {
          ghost((x + tiles[i].position.x) * 25 + offset, (y + tiles[i].position.y) * 25 + offset, tiles[i].name, currentVariant, tiles[i].rotation);
        }
        if (md) {
          if (currentItems[itemSelected - 1].amount > 0) {
            if (curPlayer.scrap >= c) {
              curPlayer.scrap -= c;
        	    md = false;
              for(var i = 0; i < tiles.length; i++) {
                var selectedPlatform = getPlatform(x, y)
                var px = getCoordsOnPlatform(x + tiles[i].position.x, y + tiles[i].position.y).x;
                var py = getCoordsOnPlatform(x + tiles[i].position.x, y + tiles[i].position.y).y;
     		        selectedPlatform.grid[px][py] = new piece(x + tiles[i].position.x + 1, y + tiles[i].position.y + 1, tiles[i].name, currentVariant, tiles[i].rotation, activePlayer, "main");
                send_action("place", {x: x + tiles[i].position.x + 1, y: y + tiles[i].position.y + 1, type: tiles[i].name, variant: currentVariant, direction: tiles[i].rotation, player: activePlayer, board: "main"});
				  console.log("new piece(" + (x + tiles[i].position.x + 1) + ", " + (y + tiles[i].position.y + 1) + ", " + tiles[i].name + ", " + currentVariant + ", " + tiles[i].rotation + ")");
              }
              currentItems[itemSelected - 1].amount --;
            }
          }
        }
      }
    }
  }
};




//25 x 25, centered.
var drawResourceIcon = function(x, y, type) {
  if (type == "wood") {
    ctx.fillStyle = "rgb(0, 120, 0)";
    ctx.beginPath();
    ctx.moveTo((x - 8) * sf, (y + 8) * sf);
    ctx.lineTo((x - 2) * sf, (y + 9) * sf);
    ctx.lineTo((x + 4) * sf, (y + 4) * sf);
    ctx.lineTo((x + 9) * sf, (y - 2) * sf);
    ctx.lineTo((x + 2) * sf, (y - 7) * sf);
    ctx.lineTo((x - 4) * sf, (y - 5) * sf);
    ctx.fill();
    ctx.fillStyle = "rgb(0, 150, 0)";
    ctx.beginPath();
    ctx.arc((x + 5) * sf, (y + 4) * sf, 3, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((x - 3) * sf, (y - 5) * sf, 2, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "stone") {
    ctx.fillStyle = "rgb(80, 80, 80)";
    ctx.beginPath();
    ctx.moveTo((x - 8) * sf, (y + 8) * sf);
    ctx.lineTo((x - 2) * sf, (y + 9) * sf);
    ctx.lineTo((x + 4) * sf, (y + 4) * sf);
    ctx.lineTo((x + 9) * sf, (y - 2) * sf);
    ctx.lineTo((x + 2) * sf, (y - 7) * sf);
    ctx.lineTo((x - 4) * sf, (y - 5) * sf);
    ctx.fill();
    ctx.fillStyle = "rgb(130, 130, 130)";
    ctx.beginPath();
    ctx.arc(x, (y + 4) * sf, 3, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc((x - 3) * sf, (y - 5) * sf, 2, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "gold") {
    ctx.fillStyle = "rgb(255, 220, 0)";
    ctx.beginPath();
    ctx.moveTo((x - 8) * sf, (y + 8) * sf);
    ctx.lineTo((x - 2) * sf, (y + 9) * sf);
    ctx.lineTo((x + 4) * sf, (y + 4) * sf);
    ctx.lineTo((x + 9) * sf, (y - 2) * sf);
    ctx.lineTo((x + 2) * sf, (y - 7) * sf);
    ctx.lineTo((x - 4) * sf, (y - 5) * sf);
    ctx.fill();
    ctx.fillStyle = "rgb(200, 170, 0)";
    ctx.beginPath();
    ctx.arc((x + 3) * sf, (y + 1) * sf, 4, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "alloy") {
    ctx.fillStyle = "rgb(200, 200, 200)";
    ctx.beginPath();
    ctx.moveTo((x - 8) * sf, (y + 8) * sf);
    ctx.lineTo((x - 2) * sf, (y + 9) * sf);
    ctx.lineTo((x + 4) * sf, (y + 4) * sf);
    ctx.lineTo((x + 9) * sf, (y - 2) * sf);
    ctx.lineTo((x + 2) * sf, (y - 7) * sf);
    ctx.lineTo((x - 4) * sf, (y - 5) * sf);
    ctx.fill();
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.beginPath();
    ctx.arc((x + 6) * sf, (y + 5) * sf, 2, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.fillStyle = "rgb(255, 255, 255)";
    ctx.beginPath();
    ctx.arc((x - 3) * sf, (y - 2) * sf, 2, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (type == "energy") {
    ctx.fillStyle = "rgb(220, 250, 0)";
    ctx.beginPath();
    ctx.moveTo((x - 3) * sf, (y - 10) * sf);
    ctx.lineTo((x + 6) * sf, (y - 1) * sf);
    ctx.lineTo((x + 2) * sf, (y + 2) * sf);
    ctx.lineTo((x + 6) * sf, (y + 10) * sf);
    ctx.lineTo((x - 3) * sf, (y + 1) * sf);
    ctx.lineTo((x + 1) * sf, (y - 2) * sf);
    ctx.fill();
  } else if (type == "sand") {
  	  ctx.fillStyle = "rgb(220, 160, 90)";
	  ctx.beginPath();
	  ctx.moveTo((x - 9) * sf, (y + 4) * sf);
	  ctx.lineTo(x * sf, (y - 3) * sf);
	  ctx.lineTo((x + 9) * sf, (y + 4) * sf);
	  ctx.fill();
	  
	  ctx.strokeStyle = "rgb(110, 80, 45)";
	  ctx.lineWidth = 1 * sf;
	  
	  ctx.beginPath();
	  ctx.moveTo((x - 9) * sf, (y + 4) * sf);
	  ctx.lineTo(x * sf, (y - 3) * sf);
	  ctx.lineTo((x + 9) * sf, (y + 4) * sf);
	  ctx.lineTo((x - 9) * sf, (y + 4) * sf);
	  ctx.stroke();
  } else if (type == "glass") {
  	  ctx.fillStyle = "rgb(225, 225, 225)";
	  ctx.beginPath();
	  ctx.moveTo(x * sf, (y - 5) * sf);
	  ctx.lineTo((x + 4) * sf, y * sf);
	  ctx.lineTo(x * sf, (y + 5) * sf);
	  ctx.lineTo((x - 4) * sf, y * sf);
	  ctx.fill();
	  
	  ctx.strokeStyle = "rgb(0, 0, 0)";
	  ctx.lineWidth = 1 * sf;
	  ctx.beginPath();
	  ctx.moveTo(x * sf, (y - 7) * sf);
	  ctx.lineTo((x + 6) * sf, y * sf);
	  ctx.lineTo(x * sf, (y + 7) * sf);
	  ctx.lineTo((x - 6) * sf, y * sf);
	  ctx.lineTo(x * sf, (y - 7) * sf);
	  ctx.lineTo(x * sf, (y + 7) * sf);
	  ctx.moveTo((x - 6) * sf, y * sf);
	  ctx.lineTo(x * sf, (y + 2) * sf);
	  ctx.lineTo((x + 6) * sf, y * sf);
	  ctx.stroke();
  } else if (type == "charcoal") {
	  ctx.strokeStyle = "rgb(0, 0, 0)";
	  ctx.lineWidth = 3 * sf;
	  
	  ctx.beginPath();
	  ctx.moveTo(x * sf, (y + 9) * sf);
	  ctx.lineTo((x - 6) * sf, (y - 9) * sf);
	  ctx.moveTo((x + 2) * sf, (y + 6) * sf);
	  ctx.lineTo((x - 2) * sf, (y - 6) * sf);
	  ctx.moveTo((x + 6) * sf, (y + 9) * sf);
	  ctx.lineTo(x * sf, (y - 9) * sf);
	  ctx.stroke();
	  
	  ctx.strokeStyle = "rgb(120, 120, 120)";
	  ctx.lineWidth = 1.5 * sf;
	  ctx.beginPath();
	  ctx.moveTo((x - 3) * sf, (y + 6) * sf);
	  ctx.lineTo((x + 1) * sf, (y - 6) * sf);
	  ctx.moveTo((x + 1.5) * sf, (y + 4) * sf);
	  ctx.lineTo((x - 1.5) * sf, (y - 4) * sf);
	  ctx.moveTo((x + 4) * sf, (y + 6) * sf);
	  ctx.lineTo(x * sf, (y - 6) * sf);
	  ctx.stroke();
	  
  } else {
    ctx.strokeStyle = "rgb(255, 0, 0)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + Math.cos(Math.PI * 0.75) * 10) * sf, (y + Math.sin(Math.PI * 0.75) * 10) * sf);
    ctx.lineTo((x - Math.cos(Math.PI * 0.75) * 10) * sf, (y - Math.sin(Math.PI * 0.75) * 10) * sf);
    ctx.stroke();
  }
}




var target = 0;
var locked = false;
var lock = {
	x: 1,
  y: 1
};




var routeMode = "selecting";
var tempOutput = 0;

var bonusUi = 0;
var bonusUiPage = 0;
var isTargeting = false;
var scan = function() {
	//background
	ctx.fillStyle = "rgb(230, 120, 30)";
  ctx.fillRect(10 * sf, 10 * sf, 150 * sf, 340 * sf);
  //x button
 	ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf;
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
      mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  //info
  var ioffset = 10;
  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.font = (15 * sf) + "px Georgia";
  ctx.textAlign = "left";
  var ilist = []
  if (target) {
  	ctx.fillText("Current selection: ", 15 * sf, 25 * sf);
    ctx.fillText(target.type, 15 * sf, 42 * sf);
    ioffset += 60;
    if (target.inventory) {
    	ilist.push("inventory");
    }
    if (target.health) {
    	ilist.push("health");
    }
    if (target.energy != undefined) {
      ilist.push("energy");
    }
    if (target.resources != undefined) {
      ilist.push("resources");
    }
    if (target.canAutoOut && activePlayer == target.player) {
      ilist.push("autooutconfig")
    }
    if (target.hasAction && activePlayer == target.player) {
      ilist.push("action");
    }
    if (target.hasSell && activePlayer == target.player) {
      ilist.push("sell");
    }
    if (target.mode != undefined && activePlayer == target.player) {
      ilist.push("mode");
    }
    if (target.hasTargeting && activePlayer == target.player) {
      ilist.push("targeting");
    }
    if (target.nextDrop) {
      ilist.push("nextdrop");
    }
    if (target.hasRouting) {
      ilist.push("routing");
    }




    for(var i = 0; i < ilist.length; i++) {
      if (true) { //waaayyy too lazy to delete this -n- ZZZZ
                  //                                \U/
    	  if (ilist[i] == "inventory") {
       	  var s = ""
          for(var j = 0; j < target.inventory.length; j++) {
          	s += target.inventory[j];
            s += ", ";
          }
          if (s == "") {
          	s = "Empty"
          }
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Inventory (" + target.inventory.length + "/" + target.inventorySize + "):", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1 * sf;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          for(var j = 0; j < target.inventory.length; j++) {
            ioffset += 15;
            ctx.fillText(target.inventory[j], 15 * sf, (ioffset + 13) * sf);
          } 
          ioffset += 20;
        } else if (ilist[i] == "resources") {
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Resources (" + target.resources.length + "): ", 19 * sf, (ioffset + 13) * sf);
          for(var j = 0; j < target.resources.length; j++) {
            ioffset += 15;
            ctx.fillText(target.resources[j], 15 * sf, (ioffset + 13) * sf);
          } 
          ioffset += 20;
        } else if (ilist[i] == "health") {
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillStyle = "rgb(0, 0, 0)";
        	ctx.fillText("Health: " + target.health, 15 * sf, (ioffset + 13) * sf);
          ioffset += 20;
        } else if (ilist[i] == "autooutconfig") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 108 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
          ctx.textAlign = "left";
          ctx.fillText("Auto Config", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1 * sf;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          if (mouseInside(15 * sf, (ioffset) * sf, 108 * sf, 18 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              bonusUi = "autooutconfig";
              bonusUiPage = 0;
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 108 * sf, 18 * sf);
          ioffset += 20;
        } else if (ilist[i] == "sell") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 60 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Selling", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          if (mouseInside(15 * sf, (ioffset) * sf, 60 * sf, 18 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              bonusUi = "selling";
              bonusUiPage = 0;
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 60 * sf, 18 * sf);
          ioffset += 20;
        } else if (ilist[i] == "action") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 70 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Activate", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          if (mouseInside(15 * sf, (ioffset) * sf, 70 * sf, 18 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              target.action();
              target.isActivating = true;
              target.activationTime = 0;
				if (isMultiplayer) {
					send_action("activate", {x: target.x, y: target.y});
				}
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 70 * sf, 18 * sf);

          ioffset += 20;
        } else if (ilist[i] == "energy") {
          ctx.fillStyle = "rgb(0, 0, 0)";      
          ctx.font = (15 * sf) + "px Georgia";     
			ctx.textAlign = "left";
        	ctx.fillText("Energy: " + target.energy, 15 * sf, (ioffset + 13) * sf);
          ioffset += 20;
        } else if (ilist[i] == "mode") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 105 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Change Mode", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          if (mouseInside(15 * sf, (ioffset) * sf, 105 * sf, 18 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              if (target.mode < target.modeList.length ) {
                target.mode ++;
              } else {
                target.mode = 1;
              }
			  if (isMultiplayer) {
				  send_action("changeMode", {x: target.x, y: target.y, newMode: target.mode});
			  }
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 105 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (12 * sf) + "px Georgia";
        	ctx.fillText("Current Mode: " + target.modeList[target.mode - 1], 15 * sf, (ioffset + 33) * sf);
          ioffset += 35;
        } else if (ilist[i] == "targeting") {
          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 80 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.textAlign = "left";
          ctx.font = (15 * sf) + "px Georgia";
          ctx.fillText("Targeting", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 1 * sf;
          ctx.strokeStyle = "rgb(0, 0, 0)";
          if (mouseInside(15 * sf, (ioffset) * sf, 80 * sf, 18 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              bonusUi = "targeting";
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 80 * sf, 18 * sf);
          ioffset += 20;
        } else if (ilist[i] == "nextdrop") {
          ctx.font = (15 * sf) + "px Georgia";
		  ctx.textAlign = "left";
          ctx.fillText("Next drop: " + target.nextDrop, 15 * sf, (ioffset + 13) * sf);
          ioffset += 20;
        } else if (ilist[i] == "routing") {
          ctx.fillStyle = "rgb(200, 200, 200)";
          ctx.fillRect(15 * sf, (ioffset) * sf, 63 * sf, 18 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.textAlign = "left";
          ctx.font = (15 * sf) + "px Georgia";
          ctx.fillText("Routing", 19 * sf, (ioffset + 13) * sf);
          ctx.lineWidth = 2 * sf;
          ctx.strokeStyle = "rgb(40, 40, 40)";
          if (mouseInside(15 * sf, (ioffset) * sf, 63 * sf, 18 * sf)) {
            ctx.strokeStyle = "rgb(120, 120, 120)";
            if (md) {
              md = false;
              bonusUi = "routing";
            }
          }
          ctx.strokeRect(15 * sf, (ioffset) * sf, 63 * sf, 18 * sf);
          ioffset += 20;
        }
        //too lazy to unindent :P
        if (bonusUi == "autooutconfig") {
          if (rotActivated) {
            rotActivated = false;
            if (target.autoOutConfig == "up") {
              target.autoOutConfig = "right";
            } else if (target.autoOutConfig == "right") {
              target.autoOutConfig = "down";
            } else if (target.autoOutConfig == "down") {
              target.autoOutConfig = "left";
            } else {
              target.autoOutConfig = "up";
            }
			if (isMultiplayer) {
				send_action("editAutoOut", {x: target.x, y: target.y, active: target.isAutoOut, newRot: target.autoOutConfig});
			}
          }
          ctx.fillStyle = "rgb(130, 20, 0)";
          ctx.fillRect(160 * sf, 405 * sf, 320 * sf, 75 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (20 * sf) + "px Courier New";
          ctx.textAlign = "left";
          ctx.fillText("Auto Output Config Menu", 170 * sf, 425 * sf);
          ctx.strokeStyle = "rgb(0, 0, 0)";
          ctx.lineWidth = 1 * sf;




          ctx.fillStyle = "rgb(50, 0, 0)";
          ctx.fillRect(165 * sf, 430 * sf, 20 * sf, 20 * sf);
          if (target.isAutoOut) {
            ctx.lineWidth = 2 * sf;
            ctx.strokeStyle = "rgb(200, 200, 200)";
            ctx.beginPath();
            ctx.moveTo(170 * sf, 435 * sf);
            ctx.lineTo(180 * sf, 445 * sf);
            ctx.moveTo(170 * sf, 445 * sf);
            ctx.lineTo(180 * sf, 435 * sf);
            ctx.stroke();




            var x, y;
            x = target.x * 25 - 12.5;
            y = target.y * 25 - 12.5;




            if (target.autoOutConfig == "up") {
              y -= 25;
            } else if (target.autoOutConfig == "down") {
              y += 25;
            } else if (target.autoOutConfig == "left") {
              x -= 25;
            } else {
              x += 25;
            }




            ctx.fillStyle = "rgba(255, 255, 0, 0.25)";
            ctx.beginPath();
            ctx.arc(x * sf, y * sf, 6 * sf, 0, Math.PI * 2, false);
            ctx.fill();
            ctx.lineWidth = 1 * sf;
            ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
            ctx.beginPath();
            ctx.arc(x * sf, y * sf, 6 * sf, 0, Math.PI * 2, false);
            ctx.stroke();
          }
          
          if (mouseInside(165 * sf, 430 * sf, 20 * sf, 20 * sf) && md) {
            md = false;
            if (target.isAutoOut) {
              target.isAutoOut = false;
            } else {
              target.isAutoOut = true;
            }
			if (isMultiplayer) {
				send_action("editAutoOut", {x: target.x, y: target.y, active: target.isAutoOut, newRot: target.autoOutConfig});
			}
          }




          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (16 * sf) + "px Courier New";
          ctx.fillText("Active", 195 * sf, 445 * sf);




          ctx.fillStyle = "rgb(150, 100, 0)";
          ctx.fillRect(350 * sf, 430 * sf, 20 * sf, 20 * sf);




          ctx.strokeStyle = "rgb(255, 255, 255)";
          ctx.lineWidth = 2 * sf;
          ctx.beginPath();
          ctx.arc(360 * sf, 440 * sf, 6 * sf, -Math.PI / 4, Math.PI / 4, true);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo((360 + Math.cos(-Math.PI / 4) * 9) * sf, (440 + Math.sin(-Math.PI / 4) * 9) * sf);
          ctx.lineTo((360 + Math.cos(-Math.PI / 4) * 4) * sf, (440 + Math.sin(-Math.PI / 4) * 4) * sf);
          ctx.lineTo(366 * sf, 438 * sf);
          ctx.lineTo((360 + Math.cos(-Math.PI / 4) * 9) * sf, (440 + Math.sin(-Math.PI / 4) * 9) * sf);
          ctx.stroke();




          ctx.strokeStyle = "rgb(0, 0, 0)";
          ctx.lineWidth = 1 * sf;
          if (mouseInside(350 * sf, 430 * sf, 20 * sf, 20 * sf)) {
            ctx.lineWidth = 2 * sf;
            if (md) {
              md = false;
              if (target.autoOutConfig == "up") {
                target.autoOutConfig = "right";
              } else if (target.autoOutConfig == "right") {
                target.autoOutConfig = "down";
              } else if (target.autoOutConfig == "down") {
                target.autoOutConfig = "left";
              } else {
                target.autoOutConfig = "up";
              }
			  	if (isMultiplayer) {
					send_action("editAutoOut", {x: target.x, y: target.y, active: target.isAutoOut, newRot: target.autoOutConfig});
				}
            }
          }
          ctx.strokeRect(350 * sf, 430 * sf, 20 * sf, 20 * sf);
        } else if (bonusUi == "selling") {
          ctx.fillStyle = "rgb(70, 160, 200)";
          ctx.fillRect(160 * sf, 405 * sf, 320 * sf, 75 * sf);
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (20 * sf) * "px Courier New";
          ctx.textAlign = "left";
          ctx.fillText("Selling :3", 170 * sf, 422 * sf);
          //var testvar = 15;
          var pages = Math.ceil(target.inventory.length / 10);




          ctx.fillText("Page: " + (bonusUiPage + 1), 370 * sf, 425 * sf);




          ctx.fillStyle = "rgb(120, 120, 120)";
          ctx.fillRect(352 * sf, 412 * sf, 15 * sf, 15 * sf);
          ctx.fillRect(436 * sf, 412 * sf, 15 * sf, 15 * sf);




          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.beginPath();
          ctx.moveTo(363 * sf, 415 * sf);
          ctx.lineTo(363 * sf, 425 * sf);
          ctx.lineTo(356 * sf, 420 * sf);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(440 * sf, 415 * sf);
          ctx.lineTo(440 * sf, 425 * sf);
          ctx.lineTo(447 * sf, 420 * sf);
          ctx.fill();




          ctx.strokeStyle = "rgb(0, 0, 0)";
          ctx.lineWidth = 1 * sf;
          if (mouseInside(352 * sf, 412 * sf, 15 * sf, 15 * sf)) {
            ctx.lineWidth = 2 * sf;
            if (md) {
              md = false;
              if ((bonusUiPage - 1) > 0) {
                bonusUiPage --;
              } else {
                bonusUiPage = pages - 1;
                console.log(pages)
              }
            }
          }
          ctx.strokeRect(352 * sf, 412 * sf, 15 * sf, 15 * sf);
          ctx.lineWidth = 1;
          if (mouseInside(436 * sf, 412 * sf, 15 * sf, 15 * sf)) {
            ctx.lineWidth = 2;
            if (md) {
              md = false;
              if ((bonusUiPage + 1) < pages) {
                bonusUiPage ++;
              } else {
                bonusUiPage = 0;
              }
              console.log(bonusUiPage)
            }
          }
          ctx.strokeRect(436 * sf, 412 * sf, 15 * sf, 15 * sf);




          var isHovering = false;




          if (bonusUiPage < 0) {
            bonusUiPage = 0;
          }
          if (pages > 0) {
            var isSelling = false;
            for(var g = 0; g < 10; g++) {
              if (bonusUiPage + 1 == pages) {
                var multi = g % 10;
                var ind = multi + ((page - 1) * 10);
                if (ind < target.inventory.length) {
                  ctx.fillStyle = "rgb(160, 160, 160)";
                  ctx.fillRect((171 + multi * 30) * sf, 450 * sf, 25 * sf, 25 * sf);
                  drawResourceIcon(183.5 + multi * 30, 462.5, target.inventory[ind]);
                  ctx.strokeStyle = "rgb(0, 0, 0)";
                  ctx.lineWidth = 1 * sf;
                  if (mouseInside((171 + multi * 30) * sf, 450 * sf, 25 * sf, 25 * sf)) {
                    ctx.lineWidth = 2 * sf;
                    isHovering = target.inventory[ind];
                    if (md) {
                      md = false;
                      isSelling = true;
					  if (isMultiplayer) {
					  	send_action("sellResource", {x: target.x, y: target.y, index: g});
					  }
                      target.inventory.splice(ind, 1);
                    }
                  }
                  ctx.strokeRect((171 + multi * 30) * sf, 450 * sf, 25 * sf, 25 * sf);
                }
              } else if (bonusUiPage >= 0) {
                var multi = g % 10;
                var ind = multi + ((page - 1) * 10);
                ctx.fillStyle = "rgb(160, 160, 160)";
                ctx.fillRect((171 + g * 30) * sf, 450 * sf, 25 * sf, 25 * sf);
                drawResourceIcon(183.5 + g * 30, 462.5, target.inventory[ind]);
                ctx.strokeStyle = "rgb(0, 0, 0)";
                ctx.lineWidth = 1 * sf;
                if (mouseInside((171 + g * 30) * sf, 450 * sf, 25 * sf, 25 * sf)) {
                  ctx.lineWidth = 2 * sf;
                  isHovering = target.inventory[ind];
                  if (md) {
                    md = false;
                    isSelling = true;
                    target.inventory.splice(ind, 1);
                  }
                }
                ctx.strokeRect((171 + g * 30) * sf, 450 * sf, 25 * sf, 25 * sf);
              }
            }
          }
          ctx.fillStyle = "rgb(0, 0, 0)";
          ctx.font = (15 * sf) + "px Courier New";
          if (!isHovering) {
            ctx.fillText("Click on resource to sell", 180 * sf, 443 * sf);
          } else {
            var value = 0;
            if (isHovering == "wood") {
              value = 24;
            } else if (isHovering == "stone") {
              value = 20;
            } else if (isHovering == "gold") {
              value = 34;
            } else if (isHovering == "alloy") {
              value = 50;
            } else if (isHovering == "charcoal") {
              value = 28;
            } else if (isHovering == "sand") {
              value = 12;
            } else if (isHovering == "glass") {
              value = 40;
            }
            ctx.fillText(isHovering + ". Sell value: " + value, 180 * sf, 443 * sf);
            if (isSelling) {
              if (activePlayer == 1) {
                p1.scrap += value;
              } else {
                p2.scrap += value;
              }
            }
          }
        } else if (bonusUi == "targeting") {
          ctx.fillStyle = "rgb(40, 40, 80)";
          ctx.fillRect(160 * sf, 405 * sf, 320 * sf, 75 * sf);
          ctx.fillStyle = "rgb(255, 170, 170)";
          ctx.font = (40 * sf) * "px Sans Serif";
          ctx.textAlign = "left";
          ctx.fillText("TARGETING", 170 * sf, 422 * sf);
          if (!isTargeting) {
            ctx.fillStyle = "rgb(80, 80, 150)";
            ctx.fillRect(165 * sf, 450 * sf, 100 * sf, 25 * sf);
            ctx.fillStyle = "rgb(255, 170, 170)";
            ctx.font = (30 * sf) * "px Sans Serif";
            ctx.fillText("QUEUE NEW", 168 * sf, 467 * sf);
			var currentTargets = 0;
			for(var gilber = 0; gilber < target.targets.length; gilber ++) {
				currentTargets += target.targets[gilber].a;
			}
            ctx.fillText("(" + currentTargets + "/" + target.maxTargets + ")", 168 * sf, 442 * sf);
            ctx.lineWidth = 1 * sf;
            if (mouseInside(165 * sf, 450 * sf, 100 * sf, 25 * sf)) {
              ctx.lineWidth = 2 * sf;
              if (md) {
                //if (target.targets.length < target.maxTargets) {
                  isTargeting = true;
                //}
              }
            }
            ctx.strokeStyle = "rgb(120, 120, 180)";
            ctx.strokeRect(165 * sf, 450 * sf, 100 * sf, 25 * sf);

            ctx.fillStyle = "rgb(80, 80, 150)";
            ctx.fillRect(305 * sf, 420 * sf, 90 * sf, 25 * sf);
            ctx.fillStyle = "rgb(255, 170, 170)";
            ctx.fillText("CLEAR", 324 * sf, 437 * sf);
            ctx.lineWidth = 1 * sf;
            if (mouseInside(305 * sf, 420 * sf, 90 * sf, 25 * sf)) {
              ctx.lineWidth = 2 * sf;
              if (md) {
                md = false;
                target.targets = [];
				 if (isMultiplayer) {
				 	send_action("changeTargeting", {x: target.x, y: target.y, newTargeting: target.targets});
				 }
              }
            }
            ctx.strokeRect(305 * sf, 420 * sf, 90 * sf, 25 * sf);
          } else {
            //target symbol
            ctx.fillStyle = "rgb(255, 0, 0)";
            ctx.beginPath();
            ctx.arc(mx, my, 2 * sf, 0, Math.PI * 2, false);
            ctx.fill();
            ctx.strokeStyle = "rgb(255, 0, 0)";
            ctx.lineWidth = 1.5 * sf;
            ctx.beginPath();
            ctx.moveTo(mx - (10 * sf), my);
            ctx.lineTo(mx - (6) * sf, my);
            ctx.moveTo(mx + (10 * sf), my);
            ctx.lineTo(mx + (6) * sf, my);
            ctx.moveTo(mx, my - (10 * sf));
            ctx.lineTo(mx, my - (6) * sf);
            ctx.moveTo(mx, my + (10 * sf));
            ctx.lineTo(mx, my + (6) * sf);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(mx, my, 7 * sf, 0, Math.PI * 2, false);
            ctx.stroke();
            //cancel button
            ctx.fillStyle = "rgb(80, 80, 150)";
            ctx.fillRect(165 * sf, 430 * sf, 85 * sf, 25 * sf);
            ctx.fillStyle = "rgb(255, 170, 170)";
            ctx.font = (30 * sf) * "px Sans Serif";
            ctx.fillText("CANCEL", 177 * sf, 447 * sf);
            ctx.lineWidth = 1 * sf;
            if (mouseInside(165 * sf, 430 * sf, 85 * sf, 25 * sf)) {
              ctx.lineWidth = 2 * sf;
              if (md) {
                md = false;
                isTargeting = false;
              }
            }
            ctx.strokeStyle = "rgb(120, 120, 180)";
            ctx.strokeRect(165 * sf, 430 * sf, 85 * sf, 25 * sf);
            if (md) {
              md = false;
              var x = Math.floor((mx / (25 * sf)));
              var y = Math.floor((my / (25 * sf)));
              console.log(x + ", " + y);
              var p = getCoordsOnPlatform(x, y);
              if (p) {
                var found = false;
                for(var brick = 0; brick < target.targets.length; brick ++) {
                  if (target.targets[brick].x == x && target.targets[brick].y == y) {
                    target.targets[brick].a ++;
                    found = true;
                    isTargeting = false;
                    break;
                  }
                }
                if (!found) {
                  target.targets.push({x: x, y: y, a: 1});
                  isTargeting = false;
                }
              }
			  if (isMultiplayer) {
				 send_action("changeTargeting", {x: target.x, y: target.y, newTargeting: target.targets});
				}
            }

          }
          
          for(var brick = 0; brick < target.targets.length; brick++) {
            ctx.fillStyle = "rgb(255, 0, 0)";
            ctx.beginPath();
            ctx.arc((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf, 2 * sf, 0, Math.PI * 2, false);
            ctx.fill();
            ctx.strokeStyle = "rgb(255, 0, 0)";
            ctx.lineWidth = 1.5 * sf;
            ctx.beginPath();
            ctx.moveTo((target.targets[brick].x * 25 + 2.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf);
            ctx.lineTo((target.targets[brick].x * 25 + 6.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf);
            ctx.moveTo((target.targets[brick].x * 25 + 22.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf);
            ctx.lineTo((target.targets[brick].x * 25 + 18.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf);
            ctx.moveTo((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 2.5) * sf);
            ctx.lineTo((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 6.5) * sf);
            ctx.moveTo((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 22.5) * sf);
            ctx.lineTo((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 18.5) * sf);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc((target.targets[brick].x * 25 + 12.5) * sf, (target.targets[brick].y * 25 + 12.5) * sf, 7 * sf, 0, Math.PI * 2, false);
            ctx.stroke();
            ctx.fillStyle = "rgb(0, 0, 0)";
            ctx.fillRect((target.targets[brick].x * 25 + 20) * sf, (target.targets[brick].y * 25 - 4) * sf, 11 * sf, 11 * sf);
            ctx.fillStyle = "rgb(255, 255, 0)";
            ctx.font = (12 * sf) + "px Courier New";
            ctx.fillText(target.targets[brick].a, (target.targets[brick].x * 25 + 22) * sf, (target.targets[brick].y * 25 + 6) * sf);
          }
        } else if (bonusUi == "routing") {
          ctx.fillStyle = "rgb(160, 170, 130)";
          ctx.fillRect(160 * sf, 405 * sf, 320 * sf, 75 * sf);
          ctx.fillStyle = "rgb(215, 100, 0)";
          ctx.font = (40 * sf) * "px Georgia";
          ctx.textAlign = "left";
          ctx.fillText("Routing :D", 170 * sf, 422 * sf);

          ctx.fillStyle = "rgb(80, 85, 65)";
          ctx.fillRect(175 * sf, 435 * sf, 80 * sf, 25 * sf);
          ctx.fillRect(260 * sf, 450 * sf, 80 * sf, 25 * sf);
          ctx.fillRect(355 * sf, 425 * sf, 80 * sf, 25 * sf);

          ctx.font = (30 * sf) + "px Courier New";
          ctx.fillText("(" + target.currentRouting.length + "/" + target.routeLimit + ")", 267 * sf, 435 * sf);

          ctx.fillStyle = "rgb(240, 255, 195)";
          ctx.font = (20 * sf) + "px Courier New";
          ctx.textAlign = "center";
          ctx.fillText("Undo", 215 * sf, 450 * sf);
          ctx.fillText("Clear", 300 * sf, 465 * sf);
          ctx.fillText("View", 395 * sf, 440 * sf);

          ctx.strokeStyle = "rgb(215, 100, 0)";
          ctx.lineWidth = 1.5 * sf;
          if (mouseInside(175 * sf, 435 * sf, 80 * sf, 25 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              if (target.currentRouting.length > 0) {
                target.currentRouting.pop();
              }
			  if (isMultiplayer) {
			  	send_action("changeRouting", {x: target.x, y: target.y, newRouting: target.currentRouting});
			  }
            }
          }
          ctx.strokeRect(175 * sf, 435 * sf, 80 * sf, 25 * sf);

          ctx.strokeStyle = "rgb(215, 100, 0)";
          ctx.lineWidth = 1.5 * sf;
          if (mouseInside(260 * sf, 450 * sf, 80 * sf, 25 * sf)) {
            ctx.lineWidth = 3 * sf;
            if (md) {
              md = false;
              target.currentRouting = [];
				if (isMultiplayer) {
			  	send_action("changeRouting", {x: target.x, y: target.y, newRouting: target.currentRouting});
			  }
            }
          }
          ctx.strokeRect(260 * sf, 450 * sf, 80 * sf, 25 * sf);

          ctx.strokeStyle = "rgb(215, 100, 0)";
          ctx.lineWidth = 1.5 * sf;
          if (mouseInside(355 * sf, 425 * sf, 80 * sf, 25 * sf)) {
            ctx.strokeStyle = "rgb(0, 0, 255)";
            ctx.lineWidth = 5 * sf;
            for(var brick = 0; brick < target.currentRouting.length; brick ++) {
              var start = {x: target.currentRouting[brick].out.x * 25 - 12.5, y: target.currentRouting[brick].out.y * 25 - 12.5};
              var end = {x: target.currentRouting[brick].input.x * 25 - 12.5, y: target.currentRouting[brick].input.y * 25 - 12.5};
              var a = Math.atan2(end.y - start.y, end.x - start.x);
              var w = 2;
              var b = 5;
              var p = 6;
              ctx.fillStyle = "rgba(255, 70, 50, 0.4)";
              ctx.beginPath();
              ctx.moveTo((start.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
              ctx.lineTo((start.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
              ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
              ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * b) * sf);
              ctx.lineTo((end.x + Math.cos(a) * p) * sf, (end.y + Math.sin(a) * p) * sf);
              ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * b) * sf);
              ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
              ctx.fill();
            }
          }
          ctx.strokeRect(355 * sf, 425 * sf, 80 * sf, 25 * sf);


          var os = target.origins;
          var ts = target.targets;
          


          if (routeMode == "selecting") {
            ctx.strokeStyle = "rgb(200, 200, 0)";
            ctx.lineWidth = 2 * sf;
            for(var brick = 0; brick < os.length; brick ++) {
              var t = accessPoint(os[brick].x, os[brick].y);
              if (t) {
                ctx.strokeRect(((os[brick].x - 1) * 25) * sf, ((os[brick].y - 1) * 25) * sf, 25 * sf, 25 * sf);
                if (mouseInside(((os[brick].x - 1) * 25) * sf, ((os[brick].y - 1) * 25) * sf, 25 * sf, 25 * sf) && md && target.currentRouting.length < target.routeLimit) {
                  md = false;
                  routeMode = "outputting";
                  tempOutput = os[brick];
                }
              }
            }
          } else if (routeMode == "outputting") {
            ctx.strokeStyle = "rgb(0, 200, 0)";
            ctx.lineWidth = 2 * sf;
            for(var brick = 0; brick < ts.length; brick ++) {
              var t = accessPoint(ts[brick].x, ts[brick].y);
              if (t) {
                ctx.strokeRect(((ts[brick].x - 1) * 25) * sf, ((ts[brick].y - 1) * 25) * sf, 25 * sf, 25 * sf);
                if (mouseInside(((ts[brick].x - 1) * 25) * sf, ((ts[brick].y - 1) * 25) * sf, 25 * sf, 25 * sf) && md && target.currentRouting.length < target.routeLimit) {
                  md = false;
                  target.currentRouting.push({out: {x: tempOutput.x, y: tempOutput.y}, input: {x: ts[brick].x, y: ts[brick].y}});
                  routeMode = "selecting";
					if (isMultiplayer) {
			  			send_action("changeRouting", {x: target.x, y: target.y, newRouting: target.currentRouting});
			  		}
                }
              }
            }
          }
          if (mouseInside(160 * sf, 405 * sf, 320 * sf, 75 * sf) && md) {
            tempOutput = 0;
            routeMode = "selecting"
          }
        }
      }
    }
  } else {
  	ctx.fillText("Current selection: ", 15 * sf, 25 * sf);
    ctx.fillText("None", 15 * sf, 42 * sf);
    bonusUi = 0;
	locked = false;
  }
  if (md && !(mouseInside(10 * sf, 10 * sf, 160 * sf, 340 * sf) || mouseInside(160 * sf, 405 * sf, 320 * sf, 75 * sf)) && bonusUi != 0) {
    if (deselectedLastFrame) {
    	bonusUi = 0;
	  } else {
	  	deselectedLastFrame = true;
	  }
  }
  //if locked
  if (locked) {
  	ctx.strokeStyle = "rgb(230, 210, 60)";
    ctx.lineWidth = 2 * sf;
    ctx.strokeRect(((lock.x - 1) * 25) * sf, ((lock.y - 1) * 25) * sf, 25 * sf, 25 * sf);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.6)";
    ctx.lineWidth = 3 * sf;
    ctx.strokeRect(((lock.x - 1) * 25 - 3) * sf, ((lock.y - 1) * 25 - 3) * sf, 31 * sf, 31 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.textAlign = "left";
    ctx.font = (15 * sf) + "px Georgia";
    ctx.fillText("X: " + lock.x + ", Y: " + lock.y, 15 * sf, 63 * sf);
  }
  //detection
  if (accessPoint(Math.ceil(mx / (25 * sf)), Math.ceil(my / (25 * sf))) && !locked && !bonusUi) {
  	var x = Math.ceil(mx / (25 * sf))
    var y = Math.ceil(my / (25 * sf))
    lock.x = x;
    lock.y = y;
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.textAlign = "left";
    ctx.font = (15 * sf) + "px Georgia";
    ctx.fillText("X: " + x + ", Y: " + y, 15 * sf, 63 * sf);
    var object = accessPoint(lock.x, lock.y);
    if (object) {
      if (object.isPointer) {
        object = object.pointer;
      }
      target = object;
      if (md) {
       	md = false;
      	locked = true;
      }
    }
  } else if (!locked) {
  	target = 0;
  } else if (md && !bonusUi) {
    if (deselectedLastFrame) {
    	target = 0;
	} else {
		deselectedLastFrame = true;
	}
  }
};

var deselectedLastFrame = false;




//format = array of pointers to the different pieces that have end of turn abilities, in chronological order.
var currentSequence = [];
//is it sequenced? used to see if turn can be ended.
var isSequenced = false;




//variable that controls the flickering of the green selection marker color.
var seqCount1 = 0;




//state of sequencing activated by pressing green check mark
var cubey = {
  x: 75,
  y: 55,
  mx: 0,
  my: 0
}
var grabbing = false;
var coffset = {
  x: 0,
  y: 0
}
var prev = {
  x: 0,
  y: 0
}
//list of pointers in order that will happen during the end of the turn.
var tempSequence = [];
var eotSequence = [];




var sequencing = function() {
  //background
  ctx.fillStyle = "rgb(60, 230, 30)";
  ctx.fillRect(155 * sf, 400 * sf, 330 * sf, 85 * sf);




  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.font = (20 * sf) + "px Courier New";
  ctx.textAlign = "left";
  ctx.fillText("Sequencing", 160 * sf, 424 * sf);




  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.fillRect(305 * sf, 405 * sf, 125 * sf, 75 * sf);




  //cubey!
  var dampen = 0.05;
  var cutoff = 0.10;
  cubey.x += cubey.mx;
  cubey.y += cubey.my;
  if (cubey.y > 60) {
    cubey.y = 60;
    cubey.my = 0;
  }




  if (cubey.mx > 0) {
    cubey.mx -= dampen;
  } else if (cubey.mx < 0) {
    cubey.mx += dampen;
  }




  if (cubey.x > 110) {
    cubey.x = 110;
    cubey.mx *= -0.75;
  }
  if (cubey.x < 15) {
    cubey.x = 15;
    cubey.mx *= -0.75;
  }




  if (Math.abs(cubey.mx) < cutoff) {
    cubey.mx = 0;
  }
  
  if (mouseInside((cubey.x - 15 + 305) * sf, (cubey.y - 15 + 405) * sf, 30 * sf, 30 * sf) && !grabbing) {
    if (md) {
      coffset.x = mx - cubey.x;
      coffset.y = my - cubey.y;
      grabbing = true;
    }
  }




  if (grabbing) {
    cubey.x = mx - coffset.x;
    cubey.y = my - coffset.y;
    if (!md) {
      grabbing = false;
      cubey.mx = mx - prev.x;
      cubey.my = my - prev.y;
    }
  } else {
    cubey.my += 0.5;
  }




  ctx.fillStyle = "rgb(10, 70, 5)";
  ctx.fillRect((cubey.x - 15 + 305) * sf, (cubey.y - 15 + 405) * sf, 30 * sf, 30 * sf);




  prev.x = mx;
  prev.y = my;




  //buttons
  
  ctx.fillStyle = "rgb(30, 130, 10)";
  ctx.fillRect(165 * sf, 445 * sf, 60 * sf, 30 * sf);
  ctx.fillRect(235 * sf, 445 * sf, 60 * sf, 30 * sf);
  ctx.fillRect(435 * sf, 405 * sf, 45 * sf, 75 * sf);
  
  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.textAlign = "center";
  ctx.font = (18  * sf) + "px Courier New";
  ctx.fillText("Undo", 195 * sf, 465 * sf);
  ctx.fillText("Clear", 265 * sf, 465 * sf)
  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 5 * sf;
  ctx.beginPath();
  ctx.moveTo(475 * sf, 415 * sf);
  ctx.lineTo(455 * sf, 465 * sf);
  ctx.lineTo(440 * sf, 445 * sf);
  ctx.stroke();




  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1 * sf;
  //undo button
  if (mouseInside(165 * sf, 445 * sf, 60 * sf, 30 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
      currentSequence.pop();
      md = false;
    }
  }
  
  ctx.strokeRect(165 * sf, 445 * sf, 60 * sf, 30 * sf);




  ctx.lineWidth = 1 * sf;
  //clear button
  if (mouseInside(235 * sf, 445 * sf, 60 * sf, 30 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
      currentSequence = []
      md = false;
    }
  }




  ctx.strokeRect(235 * sf, 445 * sf, 60 * sf, 30 * sf);




  //check mark button




  ctx.lineWidth = 1 * sf;
  if (mouseInside(435 * sf, 405 * sf, 45 * sf, 75 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
		if (isMultiplayer) {
			var tempSequence = [];
			for(var i = 0; i < currentSequence.length; i++) {
				tempSequence.push({x: currentSequence[i].x, y: currentSequence[i].y});
			}
			send_action("sequence", {sequence: tempSequence});
		}
      mode = "eoting";
      currentAction = 0;
      eotSequence = currentSequence;
      currentSequence = [];




    }
  }
  
  ctx.strokeRect(435 * sf, 405 * sf, 45 * sf, 75 * sf);
  //x button
 	ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
  	ctx.lineWidth = 3 * sf
    if (md) {
    	mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  




  var eotPieces = [];
  //make list of every piece with an end of turn ability.
  for(var i = 0; i < platforms.length; i++) {
    for(var j = 0; j < platforms[i].w; j++) {
      for(var k = 0; k < platforms[i].h; k++) {
        if (platforms[i].grid[j][k].hasEot && !platforms[i].grid[j][k].hasDoneEot) {
          if (platforms[i].grid[j][k].player == activePlayer) {
            eotPieces.push(platforms[i].grid[j][k]);
          }
        }
      }
    }
  }




  seqCount1 += 0.05;
  for(var i = 0; i < eotPieces.length; i++) {
    ctx.strokeStyle = "rgb(0, " + (120 + (Math.sin(seqCount1) * 60)) + ", 0)";
    ctx.lineWidth = 3 * sf;




    var tileOffset = 5;




    ctx.strokeRect((tileOffset + (eotPieces[i].x - 1) * 25) * sf, (tileOffset + (eotPieces[i].y - 1) * 25) * sf, (25 - tileOffset * 2) * sf, (25 - tileOffset * 2) * sf);
    if (mouseInside(((eotPieces[i].x - 1) * 25) * sf, ((eotPieces[i].y - 1) * 25) * sf, 25 * sf, 25 * sf)) {
      var canBePlaced = true;
      for(var j = 0; j < currentSequence.length; j++) {
        if (currentSequence[j] == eotPieces[i]) {
          canBePlaced = false;
          break;
        }
      }
      if (md && canBePlaced) {
        currentSequence.push(eotPieces[i]);
      }
      
    }
  }
  for(var i = 0; i < currentSequence.length; i++) {
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.fillRect(((currentSequence[i].x - 1) * 25 - 8) * sf, ((currentSequence[i].y - 1) * 25 - 8) * sf, 16 * sf, 16 * sf);
    ctx.font = (16 * sf) + "px Courier New";
    ctx.fillStyle = "rgb(230, 80, 80)";
    ctx.textAlign = "center";
    ctx.fillText(i + 1, ((currentSequence[i].x - 1) * 25) * sf, ((currentSequence[i].y - 1) * 25 + 5) * sf);
  }




  /*maybe later >:3
  //mouse decal :3
  ctx.strokeStyle = "rgb(140, 0, 0)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx, my);
  ctx.lineTo(mx, my + 12)
  ctx.lineTo(mx + 4, my + 12);
  ctx.lineTo(mx + 6, my + 10);
  ctx.lineTo(mx, my);
  ctx.stroke();
  */
};




//x = 0, y = 0 = centered.
var drawIcon = function(icon, x, y) {
  if (icon == "pipe") {
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.fillRect((x - 10) * sf, (y - 4) * sf, 20 * sf, 8 * sf);
  } else if (icon == "chest") {
    ctx.fillStyle = "rgb(20, 40, 170)";
    ctx.fillRect((x - 10) * sf, (y - 10) * sf, 20 * sf, 20 * sf);
    ctx.lineWidth = 1 * sf;
    ctx.strokeStyle = "rgb(160, 160, 160)";
    ctx.strokeRect((x - 10) * sf, (y - 10) * sf, 20 * sf, 20 * sf);
    ctx.fillStyle = "rgb(160, 160, 160)";
    ctx.fillRect((x - 4) * sf, (y - 2) * sf, 8 * sf, 4 * sf);
  } else if (icon == "generator") {
    ctx.fillStyle = "rgb(255, 100, 0)";
    ctx.fillRect((x - 10) * sf, (y - 10) * sf, 20 * sf, 20 * sf);
    ctx.strokeStyle = "rgb(40, 40, 40)";
    ctx.lineWidth = 1 * sf;
    ctx.strokeRect((x - 10) * sf, (y - 10) * sf, 20 * sf, 20 * sf);
    ctx.beginPath();
    ctx.moveTo((x - 3.33) * sf, (y - 10) * sf);
    ctx.lineTo((x - 3.33) * sf, (y + 10) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + 3.33) * sf, (y - 10) * sf);
    ctx.lineTo((x + 3.33) * sf, (y + 10) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x - 10) * sf, y * sf);
    ctx.lineTo((x + 10) * sf, y * sf);
    ctx.stroke();
  } else if (icon == "devastator") {
    ctx.fillStyle = "rgb(70, 40, 160)";
    ctx.fillRect((x - 10) * sf, (y - 10) * sf, 20 * sf, 20 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.beginPath();
    ctx.moveTo((x - 10) * sf, (y - 10) * sf);
    ctx.lineTo((x + 10) * sf, (y - 10) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo((x - 10) * sf, (y + 10) * sf);
    ctx.lineTo((x - 5) * sf, (y + 10) * sf);
    ctx.lineTo((x - 5) * sf, (y + 4) * sf);
    ctx.lineTo((x - 10) * sf, (y - 2) * sf);
    ctx.fill();
    ctx.moveTo((x + 10) * sf, (y + 10) * sf);
    ctx.lineTo((x + 5) * sf, (y + 10) * sf);
    ctx.lineTo((x + 5) * sf, (y + 4) * sf);
    ctx.lineTo((x + 10) * sf, (y - 2) * sf);
    ctx.fill();
    ctx.fillStyle = "rgb(0, 0, 230)";
    ctx.beginPath();
    ctx.moveTo((x - 6) * sf, (y - 10) * sf);
    ctx.lineTo((x + 6) * sf, (y - 10) * sf);
    ctx.lineTo(x * sf, (y - 6) * sf);
    ctx.fill();
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 3 * sf;
    ctx.beginPath();
    ctx.moveTo(x * sf, (y + 10) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.stroke();
  } else if (icon == "harvester") {
    ctx.fillStyle = "rgb(170, 40, 0)";
    ctx.fillRect((x - 9.5) * sf, (y - 9.5) * sf, 19 * sf, 19 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.fillRect((x - 5) * sf, (y - 9.5) * sf, 10 * sf, 3 * sf)
    ctx.fillStyle = "rgb(200, 200, 200)";
    ctx.beginPath();
    ctx.moveTo((x + Math.sin(0) * 10) * sf, (y + Math.sin(0) * 10) * sf);
    for(var i = 0; i < 16; i++) {
      ctx.lineTo((x + Math.cos(i * Math.PI / 4 - Math.PI / 8) * 4) * sf, (y + Math.sin(i * Math.PI / 4 - Math.PI / 8) * 4) * sf);
      ctx.lineTo((x + Math.cos(i * Math.PI / 4) * 10) * sf, (y + Math.sin(i * Math.PI / 4) * 10) * sf);
    }
    ctx.fill();
    ctx.fillStyle = "rgb(80, 80, 80)";
    ctx.beginPath();
    ctx.arc(x * sf, y * sf, 2 * sf, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (icon == "appraiser") {
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.fillRect((x - 9.5) * sf, (y + 3.5) * sf, 19 * sf, 9 * sf);
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 2 * sf;
    ctx.strokeRect((x - 9.5) * sf, (y - 9.5) * sf, 19 * sf, 12 * sf);
    ctx.fillStyle = "rgba(120, 200, 230, 0.4)";
    ctx.fillRect((x - 9.5) * sf, (y - 9.5) * sf, 19 * sf, 12 * sf);
  } else if (icon == "chipper") {
    ctx.fillStyle = "rgb(150, 150, 150)";
    ctx.fillRect((x - 8.5) * sf, (y - 8.5) * sf, 17 * sf, 17 * sf);
    ctx.strokeStyle = "rgb(255, 40, 30)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo((x - 8.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x + 9.5) * sf, (y + 9.5) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + 9.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x - 8.5) * sf, (y + 9.5) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x - 4.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x + 9.5) * sf, (y + 5.5) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + 5.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x - 8.5) * sf, (y + 5.5) * sf);
    ctx.stroke();
    ctx.strokeStyle = "rgb(60, 60, 60)";
    ctx.strokeRect((x - 8.5) * sf, (y - 8.5) * sf, 17 * sf, 17 * sf);
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo((x - 8.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x - 3.5) * sf, (y - 13.5) * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo((x + 8.5) * sf, (y - 8.5) * sf);
    ctx.lineTo((x + 3.5) * sf, (y - 13.5) * sf);
    ctx.stroke();
  } else if (icon == "cannon") {
    ctx.strokeStyle = "rgb(60, 60, 60)";
    ctx.lineWidth = 9 * sf;
    var angle = Math.PI * -0.75;
    ctx.beginPath();
    ctx.moveTo((x) * sf, (y) * sf);
    ctx.lineTo((x + Math.cos(angle) * 14) * sf, (y + Math.sin(angle) * 14) * sf);
    ctx.stroke();
    
    ctx.fillStyle = "rgb(100, 100, 100)";
    ctx.beginPath();
    ctx.arc((x) * sf, (y) * sf, 8 * sf, 0, Math.PI * 2, false);
    ctx.fill();
  } else if (icon == "jumper") {
    ctx.fillStyle = "rgb(220, 120, 0)";
    var a = Math.PI * -0.5;
    ctx.beginPath();
    ctx.moveTo((x + Math.cos(a) * 10) * sf, (y + Math.sin(a) * 10) * sf);
    a += Math.PI / 1.5;
    ctx.lineTo((x + Math.cos(a) * 10) * sf, (y + Math.sin(a) * 10) * sf);
    a += Math.PI / 1.5;
    ctx.lineTo((x + Math.cos(a) * 10) * sf, (y + Math.sin(a) * 10) * sf);
    ctx.fill();
  } else if (icon == "drill s") {
    ctx.fillStyle = "rgb(0, 80, 0)";
    ctx.beginPath();
    ctx.moveTo((x - 12.5) * sf, (y - 12.5) * sf);
    ctx.lineTo((x + 12.5) * sf, (y - 12.5) * sf);
    ctx.lineTo((x + 12.5) * sf, (y + 12.5) * sf);
    ctx.lineTo((x - 12.5) * sf, (y + 12.5) * sf);
    ctx.lineTo((x - 12.5) * sf, (y - 12.5) * sf);
    ctx.arc(x * sf, y * sf, 9 * sf, 0, Math.PI * 2, false);
    ctx.fill();
      
    ctx.fillStyle = "rgb(130, 130, 130)";
    ctx.beginPath()
    ctx.arc(x * sf, y * sf, 9 * sf, 0, Math.PI * 2, false);
    ctx.fill();




    ctx.strokeStyle = "rgb(30, 30, 30)";
    ctx.lineWidth = 1.5 * sf;
    var a = 0;
    ctx.beginPath();
    ctx.moveTo((x + Math.cos(a) * 9) * sf, (y + Math.sin(a) * 9) * sf);
    for(var going = 0; going < 16; going ++) {
      a += Math.PI / 4;
      ctx.lineTo((x + Math.cos(a) * (9 - going / 2)) * sf, (y + Math.sin(a) * (9 - going / 2)) * sf);
    }
    ctx.stroke();
  } else if (icon == "smelter") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(220, 150, 80)";
    ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
    ctx.strokeStyle = "rgb(110, 75, 40)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.moveTo(x * sf, y * sf);
    ctx.lineTo((x + 25) * sf, y * sf);
    ctx.lineTo((x + 25) * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, (y + 25) * sf);
    ctx.lineTo(x * sf, y * sf);
    ctx.stroke();
    ctx.fillStyle = "rgb(120, 120, 120)";
    ctx.beginPath();
    ctx.moveTo((x + 5) * sf, (y + 16) * sf);
    ctx.lineTo((x + 8) * sf, (y - 10) * sf);
    ctx.lineTo((x + 17) * sf, (y - 10) * sf);
    ctx.lineTo((x + 20) * sf, (y + 16) * sf);
    ctx.fill();
    ctx.strokeStyle = "rgb(60, 35, 20)";
    ctx.lineWidth = 1.5 * sf;
    ctx.beginPath();
    ctx.moveTo((x + 5) * sf, (y + 16) * sf);
    ctx.lineTo((x + 8) * sf, (y - 10) * sf);
    ctx.lineTo((x + 17) * sf, (y - 10) * sf);
    ctx.lineTo((x + 20) * sf, (y + 16) * sf);
    ctx.stroke();
    ctx.fillStyle = "rgb(20, 20, 20)";
    ctx.beginPath();
    ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
    ctx.stroke();
  } else if (icon == "piercer") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(180, 180, 180)";
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 23) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 23) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 13) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(20, 30, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 8.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 16.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 5) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.fillStyle = "rgb(200, 200, 255)";
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 2) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 4) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 8) * sf);
        ctx.lineTo((x + 23) * sf, (y + 8) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(130, 230, 255)";
        ctx.lineWidth = 2 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 7.25) * sf, (y + 2) * sf);
        ctx.lineTo((x + 7.25) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((x + 17.75) * sf, (y + 2) * sf);
        ctx.lineTo((x + 17.75) * sf, (y + 12) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 17) * sf);
        ctx.stroke();
        ctx.strokeStyle = "rgb(100, 130, 230)";
        ctx.lineWidth = 3 * sf;
        ctx.beginPath();
        ctx.moveTo((x + 12.5) * sf, (y + 23) * sf);
        ctx.lineTo((x + 12.5) * sf, (y + 2) * sf);
        ctx.stroke();
  } else if (icon == "alpha ray") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(150, 0, 0)";
      var a = Math.PI * -0.5;
      ctx.beginPath();
      ctx.arc((x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 12.5 - Math.sin(a) * 1.5) * sf, 9 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(255, 50, 20)";
      ctx.font = (20 * sf) + "px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("α", (x + 12.5 - Math.cos(a) * 1.5) * sf, (y + 16.5 - Math.sin(a) * 1.5) * sf);




      ctx.fillStyle = "rgb(120, 120, 120)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 8 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 8 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * -0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * -0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * -0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * -0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * -0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * -0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * -0.5) * 1) * sf);
      ////////////////////////////////////////////////////////////////////
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10 + Math.cos(a + Math.PI * 0.5) * 1) * sf, (y + 12.5 + Math.sin(a) * 10 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 11.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 11.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 13.5 + Math.cos(a + Math.PI * 0.5) * 1.5) * sf, (y + 12.5 + Math.sin(a) * 13.5 + Math.sin(a + Math.PI * 0.5) * 1) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 12 + Math.cos(a + Math.PI * 0.5) * 4) * sf, (y + 12.5 + Math.sin(a) * 12 + Math.sin(a + Math.PI * 0.5) * 4) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 9.5 + Math.cos(a + Math.PI * 0.5) * 2) * sf, (y + 12.5 + Math.sin(a) * 9.5 + Math.sin(a + Math.PI * 0.5) * 2) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 12) * sf, (y + 12.5 + Math.sin(a) * 12) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(250, 0, 0)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 14) * sf, (y + 12.5 + Math.sin(a) * 14) * sf, 1.5 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.fillStyle = "rgb(255, 90, 50)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * 16) * sf, (y + 12.5 + Math.sin(a) * 16) * sf, 1 * sf, 0, Math.PI * 2, false);
      ctx.fill();
  } else if (icon == "mosquito") {
    x -= 12.5;
    y -= 12.5;
    var a = Math.PI * -0.5;
      ctx.fillStyle = "rgb(200, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(50, 50, 50)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.5) * 8) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 255, 255)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 3.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -10) * sf, (y + 12.5 + Math.sin(a) * -10) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 3.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 3.5) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(180, 180, 180)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = 1.6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -5.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * -5.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgb(80, 80, 80)";
      if (this.armed) {
        ctx.fillStyle = "rgb(200, 0, 0)";
      }
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * 0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * 0.5) * 2.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * 0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * 0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 10.5) * sf, (y + 12.5 + Math.sin(a) * 10.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 7.5 + Math.cos(a + Math.PI * -0.5) * 4.5) * sf, (y + 12.5 + Math.sin(a) * 7.5 + Math.sin(a + Math.PI * -0.5) * 4.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * 4.5 + Math.cos(a + Math.PI * -0.5) * 2.5) * sf, (y + 12.5 + Math.sin(a) * 4.5 + Math.sin(a + Math.PI * -0.5) * 2.5) * sf);
      ctx.stroke();
  } else if (icon == "artillery") {
    x -= 12.5;
    y -= 12.5;
    x *= 2;
    y *= 2;
    sf /= 2;
    ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 3) * sf, (y + 5) * sf);
      ctx.lineTo((x + 25) * sf, (y + 2) * sf);
      ctx.lineTo((x + 47) * sf, (y + 5) * sf);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 8) * sf, (y + 37) * sf);
      ctx.lineTo((x + 25) * sf, (y + 30) * sf);
      ctx.lineTo((x + 42) * sf, (y + 37) * sf);
      ctx.stroke();
      ctx.fillStyle = "rgb(100, 100, 100)";
      ctx.beginPath();
      ctx.moveTo((x + 13) * sf, (y + 25) * sf);
      ctx.lineTo((x + 20) * sf, (y + 37) * sf);
      ctx.lineTo((x + 20) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 45) * sf);
      ctx.lineTo((x + 30) * sf, (y + 37) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.lineTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y - 10) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(60, 60, 60)";
      ctx.beginPath();
      ctx.moveTo((x + 20) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 13) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo((x + 30) * sf, (y - 10) * sf);
      ctx.lineTo((x + 25) * sf, (y - 10) * sf);
      ctx.lineTo((x + 37) * sf, (y + 25) * sf);
      ctx.fill();
      ctx.fillStyle = "rgb(40, 40, 40)";
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(60, 60, 60)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.ellipse((x + 25) * sf, (y - 10) * sf, 4.5 * sf, 2.5 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.fillStyle = "rgb(75, 75, 75)";
      ctx.beginPath();
      ctx.moveTo((x + 18) * sf, (y + 25) * sf);
      ctx.lineTo((x + 32) * sf, (y + 25) * sf);
      ctx.lineTo((x + 27) * sf, (y + 8) * sf);
      ctx.lineTo((x + 23) * sf, (y + 8) * sf);
      ctx.fill();
      //wheels
      ctx.fillStyle = "rgb(130, 50, 0)";
      ctx.fillRect((x + 11) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.fillRect((x + 35) * sf, (y + 13) * sf, 4 * sf, 16 * sf);
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(60, 20, 0)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 11) * sf, (y + 13) * sf);
      ctx.lineTo((x + 11) * sf, (y + 29) * sf);
      ctx.arc((x + 13) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 15) * sf, (y + 13) * sf);
      ctx.arc((x + 13) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((x + 35) * sf, (y + 13) * sf);
      ctx.lineTo((x + 35) * sf, (y + 29) * sf);
      ctx.arc((x + 37) * sf, (y + 29) * sf, 2 * sf, Math.PI, 0, true);
      ctx.lineTo((x + 39) * sf, (y + 13) * sf);
      ctx.arc((x + 37) * sf, (y + 13) * sf, 2 * sf, 0, Math.PI, true);
      ctx.stroke();
      sf *= 2;
  } else if (icon == "drill m") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(190, 195, 175)";
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);
      ctx.fillStyle = "rgb(160, 170, 140)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(40, 40, 40)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();




      ctx.lineWidth = 1 * sf;
      ctx.strokeStyle = "rgb(20, 20, 20)";
      ctx.beginPath();
      var a = 0;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
      ctx.beginPath();
      var a = Math.PI;
      for(var gong = 0; gong < 16; gong ++) {
        var interior = 10 + gong * -0.625;
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * interior) * sf, (y + 12.5 + Math.sin(a) * interior) * sf);
        a += Math.PI * 0.25;
      }
      ctx.stroke();
  } else if (icon == "passive healer") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(200, 200, 200)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 12.5) * sf, 10 * sf, 0, Math.PI * 2, false);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
  } else if (icon == "alloy healer") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(130, 130, 130)";
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 3) * sf);
      ctx.lineTo((x + 22) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 22) * sf);
      ctx.lineTo((x + 3) * sf, (y + 12.5) * sf);
      ctx.stroke();
      ctx.strokeStyle = "rgb(255, 0, 0)";
      ctx.lineWidth = 4 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5) * sf, (y + 7) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 18) * sf);
      ctx.moveTo((x + 7) * sf, (y + 12.5) * sf);
      ctx.lineTo((x + 18) * sf, (y + 12.5) * sf);
      ctx.stroke();
  } else if (icon == "firing array bp") {
    x -= 12.5;
    y -= 12.5;
    ctx.fillStyle = "rgb(80, 170, 240)";
      ctx.fillRect((x + 2) * sf, (y + 2) * sf, 21 * sf, 21 * sf);
      ctx.fillStyle = "rgb(5, 20, 80)";
      ctx.beginPath();
      ctx.arc((x + 12.5) * sf, (y + 17.5) * sf, 2.4 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 6) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((x + 19) * sf, (y + 14.5) * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.strokeStyle = "rgb(5, 20, 80)";
      ctx.lineWidth = 1 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 6) * sf, (y + 14.5) * sf);
      ctx.lineTo((x + 6) * sf, (y + 20) * sf);
      ctx.lineTo((x + 12.5) * sf, (y + 17.5) * sf);
      ctx.lineTo((x + 19) * sf, (y + 20) * sf);
      ctx.lineTo((x + 19) * sf, (y + 14.5) * sf);
      ctx.stroke();

      var a = Math.PI * -0.5;
      
      var s = {x: 12.5, y: 14.5}
      var angles = [a - Math.PI * 0.3, a - Math.PI * 0.15, a, a + Math.PI * 0.15, a + Math.PI * 0.3];

      ctx.fillStyle = "rgb(5, 20, 80)";

      for(var gong = 0; gong < angles.length; gong ++) {
        var start = {x: s.x + Math.cos(angles[gong]) * 2.5 + x, y: s.y + Math.sin(angles[gong]) * 2.5 + y};
        var end = {x: s.x + Math.cos(angles[gong]) * 7.5 + x, y: s.y + Math.sin(angles[gong]) * 7.5 + y}
        var a = Math.atan2(end.y - start.y, end.x - start.x);
        var w = 1;
        var b = 3;
        var p = 4;
        ctx.beginPath();
        ctx.moveTo((start.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.lineTo((start.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (start.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * w) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * -0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * -0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a) * p) * sf, (end.y + Math.sin(a) * p) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * b) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * b) * sf);
        ctx.lineTo((end.x + Math.cos(a + Math.PI * 0.5) * w) * sf, (end.y + Math.sin(a + Math.PI * 0.5) * w) * sf);
        ctx.fill();
      }
  } else if (icon == "woodcutter") {
    x -= 12.5;
    y -= 12.5;
    var r = 10;
      var a = Math.PI * -0.5;

      ctx.strokeStyle = "rgb(140, 140, 140)";
      ctx.lineWidth = r * 2 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(140, 140, 140)";
      ctx.beginPath();
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, 0, Math.PI * 2, false);
      ctx.fill();

      ctx.strokeStyle = "rgb(80, 80, 80)";
      ctx.lineWidth = r / 6 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * r) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * r) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * r) * sf);
      ctx.stroke();

      ctx.strokeStyle = "rgb(190, 190, 190)";
      ctx.lineWidth = r * 0.21 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * 0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * 0.5) * (r * 0.72)) * sf);
      ctx.arc((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333)) * sf, r * 0.72 * sf, Math.PI * 0.5 + a, Math.PI * 1.5 + a, true);
      ctx.lineTo((x + 12.5 + Math.cos(a) * -12.5 + Math.cos(a + Math.PI * -0.5) * (r * 0.72)) * sf, (y + 12.5 + Math.sin(a) * -12.5 + Math.sin(a + Math.PI * -0.5) * (r * 0.72)) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(80, 80, 80)";
      ctx.beginPath();
      var an = 0
      for(var gong = 0; gong < 6; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.fill();

      ctx.beginPath();
      var an = 0
      for(var gong = 0; gong < 8; gong ++) {
        if (gong == 0) {
          ctx.moveTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        }
        ctx.lineTo((x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(an) * (r * 0.25)) * sf, (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(an) * (r * 0.25)) * sf);
        an += Math.PI * 0.3333;
      }
      ctx.stroke();

      var spikes = [{x: (x + 12.5 + Math.cos(a + Math.PI * 0.5) * r + Math.cos(a) * (-12.5)), y: (y + 12.5 + Math.sin(a + Math.PI * 0.5) * r + Math.sin(a) * (-12.5)), a: a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a - Math.PI * 0.5) * r + Math.cos(a) * (-12.5)), y: (y + 12.5 + Math.sin(a - Math.PI * 0.5) * r + Math.sin(a) * (-12.5)), a: a - Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a - Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a - Math.PI * 0.5) * r), a: a - Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(a + Math.PI * 0.5) * r), a: a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (5) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (5) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (5) + a + Math.PI * 0.5},
      {x: (x + 12.5 + Math.cos(a) * (-12.5 + Math.PI * r * 0.333) + Math.cos(Math.PI / -15 * (10) + a + Math.PI * 0.5) * r), y: (y + 12.5 + Math.sin(a) * (-12.5 + Math.PI * r * 0.333) + Math.sin(Math.PI / -15 * (10) + a + Math.PI * 0.5) * r), a: Math.PI / -15 * (10) + a + Math.PI * 0.5}
      ];

      /*ctx.fillStyle = "rgb(255, 200, 200)";
      ctx.beginPath();
      ctx.arc(spikes[2].x * sf, spikes[2].y * sf, 2 * sf, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.arc((spikes[2].x + Math.cos(spikes[2].a) * 30) * sf, (spikes[2].y + Math.sin(spikes[2].a) * 30) * sf, 50 * sf, 0, Math.PI * 2, false);
      ctx.fill();*/
      
      for(var gong = 0; gong < spikes.length; gong ++) {
        ctx.fillStyle = "rgb(130, 130, 130)";
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.fill();
        ctx.strokeStyle = "rgb(80, 80, 80)";
        ctx.lineWidth = r / 6 * sf;
        ctx.beginPath();
        ctx.moveTo((spikes[gong].x + Math.cos(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a + Math.PI * 0.5) * (r / 4)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a) * (r / 3)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a) * (r / 3)) * sf);
        ctx.lineTo((spikes[gong].x + Math.cos(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf, (spikes[gong].y + Math.sin(spikes[gong].a - Math.PI * 0.5) * (r / 4)) * sf);
        ctx.stroke();
      }
  } else if (icon == "polluter") {
    x -= 12.5;
    y -= 12.5;
    var a = Math.PI * 0.5;

      var g = ctx.createLinearGradient((x + 12.5 + Math.cos(a) * 12.5) * sf, (y + 12.5 + Math.sin(a) * 12.5) * sf, (x + 12.5 + Math.cos(a) * -12.5) * sf, (y + 12.5 + Math.sin(a) * -12.5) * sf);
      g.addColorStop(0, "rgb(150, 0, 0)");
      g.addColorStop(0.75, "rgb(50, 0, 0)");
      g.addColorStop(1, "rgb(50, 0, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x * sf, y * sf, 25 * sf, 25 * sf);

      ctx.strokeStyle = "rgb(75, 0, 0)";
      ctx.lineWidth = 2.5 * sf;
      var val = Math.sqrt(2) * 0.94;
      ctx.beginPath();
      ctx.moveTo((x + 12.5 + Math.cos(a + Math.PI * 0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.25) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * 0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * 0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.75) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.75) * 12.5 * val) * sf);
      ctx.lineTo((x + 12.5 + Math.cos(a + Math.PI * -0.25) * 12.5 * val) * sf, (y + 12.5 + Math.sin(a + Math.PI * -0.25) * 12.5 * val) * sf);
      ctx.stroke();

      ctx.fillStyle = "rgb(170, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.fill();
      ctx.strokeStyle = "rgb(100, 0, 0)";
      ctx.lineWidth = 1.5 * sf;
      ctx.beginPath();
      ctx.moveTo((x + 5) * sf, (y + 16) * sf);
      ctx.lineTo((x + 8) * sf, (y - 10) * sf);
      ctx.lineTo((x + 17) * sf, (y - 10) * sf);
      ctx.lineTo((x + 20) * sf, (y + 16) * sf);
      ctx.stroke();




      ctx.fillStyle = "rgb(20, 60, 60)";
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((x + 12.5) * sf, (y - 10) * sf, 4.5 * sf, 3 * sf, 0, 0, Math.PI * 2, false);
      ctx.stroke();
  } else if (icon == "perfect") {
	  	  sf *= 0.5;
	  	  x *= 1 / 0.5;
	      y *= 1 / 0.5;
		  var a = Math.PI * -0.75;
		  ctx.fillStyle = "rgb(14, 123, 22)";
		  ctx.lineWidth = 1.5 * sf;
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 1.5) * 12.5) * sf);
		  ctx.fill();
		  
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.fill();
		  
		  //outline:
		  
		  ctx.lineWidth = 1.25 * sf;
		  ctx.strokeStyle = "rgb(0, 0, 40)";
		  ctx.beginPath();
		  //ups
		  ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a) * 8.5) * sf, (y + Math.sin(a) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  //downs
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * 0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 8.5) * sf, (y + Math.sin(a + Math.PI) * 8.5) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 7.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * 1.5) * 7.5 + Math.sin(a + Math.PI) * 3) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a + Math.PI) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a + Math.PI) * 3) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a + Math.PI) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a + Math.PI) * 7) * sf);
		  
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 37.5 + Math.cos(a) * 7) * sf, (y + Math.sin(a + Math.PI * -0.5) * 37.5 + Math.sin(a) * 7) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * 33.5 + Math.cos(a) * 3) * sf, (y + Math.sin(a + Math.PI * -0.5) * 33.5 + Math.sin(a) * 3) * sf);
		  
		  ctx.stroke();
		  
	  	  ctx.fillStyle = "rgb(40, 33, 152)";
		  ctx.beginPath();
		  ctx.moveTo((x + Math.cos(a) * 5.6) * sf, (y + Math.sin(a) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 8) * sf, (y + Math.sin(a + Math.PI * 0.5) * 8) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI) * 5.6) * sf, (y + Math.sin(a + Math.PI) * 5.6) * sf);
		  ctx.lineTo((x + Math.cos(a + Math.PI * 1.5) * 8) * sf, (y + Math.sin(a + Math.PI * 1.5) * 8) * sf);
		  ctx.fill();
		  sf *= 1/0.5;
  } else if (icon == "force converter") {
  	var a = Math.PI * -0.5;
	
	var pes = [
		{x: -2.5, y: -2.5}, {x: -7.5, y: -5.5}, {x: -7.5, y: -9}, {x: -5, y: -12.5}, {x: -7.5, y: -12.5}, {x: -10, y: -10}, {x: -10, y: -5}, {x: -5, y: 0},
		{x: -10, y: 5}, {x: -10, y: 10}, {x: -7.5, y: 12.5}, {x: -5, y: 12.5}, {x: -7.5, y: 9}, {x: -7.5, y: 5.5}, {x: -2.5, y: 2.5},
		{x: 2.5, y: 2.5}, {x: 7.5, y: 5.5}, {x: 7.5, y: 9}, {x: 5, y: 12.5}, {x: 7.5, y: 12.5}, {x: 10, y: 10}, {x: 10, y: 5}, {x: 5, y: 0},
		{x: 10, y: -5}, {x: 10, y: -10}, {x: 7.5, y: -12.5}, {x: 5, y: -12.5}, {x: 7.5, y: -9}, {x: 7.5, y: -5.5}, {x: 2.5, y: -2.5}];
	
	ctx.fillStyle = "rgb(50, 100, 200)";
	
	ctx.beginPath();
	for(var g = 0; g < pes.length; g++) {
		if (g == 0) {
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
		} else {
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * pes[g].x + Math.cos(a) * pes[g].y) * sf, (y + Math.sin(a + Math.PI * -0.5) * pes[g].x + Math.sin(a) * pes[g].y) * sf);
		}
		//ctx.arc((x + pes[g].x) * sf, (y + pes[g].y) * sf, 1 * sf, 0, Math.PI * 2, false);
	}
	ctx.fill();
	
	var sout = 12;
	var sin = 3.5 * Math.sqrt(2);
	
	ctx.fillStyle = "rgb(170, 150, 40)";
	ctx.beginPath();
	for(var g = 0; g < 8; g ++) {
		var d = 0;
		if (g % 2 == 0) {
			d = sout;
		} else {
			d = sin;
		}
		if (g == 0) {
			ctx.moveTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
		} else {
			ctx.lineTo((x + Math.cos(a + Math.PI * -0.25 * g) * d) * sf, (y + Math.sin(a + Math.PI * -0.25 * g) * d) * sf);
		}
	}
	ctx.fill();
	
	var sideoff = -9;
	var long = 8;
	var short = 2.5;
	ctx.fillStyle = "rgb(20, 60, 60)";
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
	
	sideoff = 9;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
	
	ctx.fillStyle = "rgb(10, 30, 30)";
	sideoff = 0;
	long = 10;
	short = 3.5;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff - short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff - short)) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * sideoff + Math.cos(a) * -long) * sf, (y + Math.sin(a + Math.PI * -0.5) * sideoff + Math.sin(a) * -long) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * -0.5) * (sideoff + short)) * sf, (y + Math.sin(a + Math.PI * -0.5) * (sideoff + short)) * sf);
	ctx.fill();
  } else if (icon == "jailbreak") {
	sf *= 0.5;
	x *= 1 / 0.5;
	y *= 1 / 0.5;
	var temp = 12.5 * Math.sqrt(2);
	y += -temp;
	
	var a = Math.PI * -0.75;
	
	var colors = ["rgb(180, 180, 180)", "rgb(255, 30, 20)", "rgb(200, 10, 50)", "rgb(150, 0, 60)", "rgb(220, 30, 10)", "rgb(255, 80, 50)", "rgb(185, 15, 30)"];
	var shapes = [
		[{x: 4, y: 10}, {x: 5, y: 12.5}, {x: -5, y: 12.5}, {x: -4, y: 10}],
		[{x: 0, y: -11.5}, {x: -10, y: 0}, {x: -4, y: -1}, {x: 0, y: -3.5}],
		[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: -1}, {x: 0, y: -3.5}],
		[{x: 4, y: -1}, {x: 10, y: 0}, {x: 4, y: 10}, {x: 0, y: 5}],
		[{x: -4, y: -1}, {x: -10, y: 0}, {x: -4, y: 10}, {x: 0, y: 5}],
		[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}],
		[{x: 0, y: 5}, {x: 4, y: 10}, {x: -4, y: 10}]];
	
	var outlines = [[{x: 0, y: -11.5}, {x: 10, y: 0}, {x: 4, y: 10}, {x: -4, y: 10}, {x: -10, y: 0}, {x: 0, y: -11.5}, {x: 10, y: 0}],
		[{x: 0, y: -3.5}, {x: 4, y: -1}, {x: 0, y: 5}, {x: -4, y: -1}, {x: 0, y: -3.5}, {x: 4, y: -1}],
		[{x: 0, y: -11.5}, {x: 0, y: -3.5}],
		[{x: 4, y: -1}, {x: 10, y: 0}],
		[{x: 0, y: 5}, {x: 4, y: 10}],
		[{x: 0, y: 5}, {x: -4, y: 10}],
		[{x: -4, y: -1}, {x: -10, y: 0}],
		[{x: 4, y: 10}, {x: 5, y: 12.5}],
		[{x: -4, y: 10}, {x: -5, y: 12.5}]];
	
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	for(var l = 0; l < outlines.length; l++) {
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(100, 5, 5)";
		ctx.beginPath();
		for(var g = 0; g < outlines[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			}
		}
		ctx.stroke();
	}
	
	y += temp;
	
	//-----
	
	x += temp;
	
	var colors = ["rgb(170, 170, 170)", "rgb(170, 25, 25)"];
	var shapes = [
		[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}, {x: -12.5, y: -5}, {x: -5, y: -5}, {x: -5, y: -12.5}],
		[{x: 1.5, y: -12.5}, {x: 1.5, y: 1.5}, {x: -12.5, y: 1.5}, {x: -12.5, y: -1.5}, {x: -1.5, y: -1.5}, {x: -1.5, y: -12.5}]];
	
	var outlines = [
		[{x: 5, y: -12.5}, {x: 5, y: 5}, {x: -12.5, y: 5}],
		[{x: -5, y: -12.5}, {x: -5, y: -5}, {x: -12.5, y: -5}]];
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	for(var l = 0; l < outlines.length; l++) {
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(100, 5, 5)";
		ctx.beginPath();
		for(var g = 0; g < outlines[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * outlines[l][g].x + Math.cos(a + Math.PI) * outlines[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * outlines[l][g].x + Math.sin(a + Math.PI) * outlines[l][g].y) * sf);
			}
		}
		ctx.stroke();
	}
	
	ctx.fillStyle = "rgb(140, 0, 40)";
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 4 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.arc((x + Math.cos(a + Math.PI) * -7.5) * sf, (y + Math.sin(a + Math.PI) * -7.5) * sf, 2.5 * sf, a + Math.PI * 1.5, a + Math.PI * 0.5, true);
	ctx.fill();
	
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 4 * sf, a, a + Math.PI, true);
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -5) * sf, 2.5 * sf, a + Math.PI, a, false);
	ctx.fill();
	
	
	ctx.strokeStyle = "rgb(90, 10, 25)";
	ctx.lineWidth = 2 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
	ctx.stroke();
	
	ctx.strokeStyle = "rgb(200, 30, 60)";
	ctx.lineWidth = 1 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * 5 + Math.cos(a + Math.PI) * -3.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 5 + Math.sin(a + Math.PI) * -3.5) * sf, 5 * sf, a, a + Math.PI, false);
	ctx.stroke();
	
	
	ctx.strokeStyle = "rgb(90, 80, 15)";
	ctx.lineWidth = 2 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.stroke();
	
	ctx.strokeStyle = "rgb(200, 180, 40)";
	ctx.lineWidth = 1 * sf;
	ctx.beginPath();
	ctx.arc((x + Math.cos(a + Math.PI * 0.5) * -3.5 + Math.cos(a + Math.PI) * 5) * sf, (y + Math.sin(a + Math.PI * 0.5) * -3.5 + Math.sin(a + Math.PI) * 5) * sf, 5 * sf, a + Math.PI * 0.5, a + Math.PI * 1.5, false);
	ctx.stroke();
	
	x -= temp;
	
	//-----
	
	y += temp;
	
	ctx.strokeStyle = "rgb(60, 60, 60)";
	ctx.lineWidth = 10 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * 10) * sf, (y + Math.sin(a + Math.PI * 0.5) * 10) * sf);
	ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * 12.5) * sf, (y + Math.sin(a + Math.PI * 0.5) * 12.5) * sf);
	ctx.stroke();
	
	ctx.fillStyle = "rgb(220, 220, 220)";
	ctx.beginPath();
	ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
	ctx.fill();
	
	ctx.strokeStyle = "rgb(20, 20, 20)";
	ctx.lineWidth = 1.5 * sf;
	ctx.beginPath();
	ctx.arc(x * sf, y * sf, 11.5 * sf, 0, Math.PI * 2, false);
	ctx.stroke();
	
	ctx.fillStyle = "rgb(35, 35, 35)";
	var ta = Math.PI * (1/6) + a + Math.PI * 0.5;
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.beginPath();
		ctx.arc((x + Math.cos(ta) * 6.5) * sf, (y + Math.sin(ta) * 6.5) * sf, 2 * sf, 0, Math.PI * 2, false);
		ctx.fill();
		ta += Math.PI * (-1/3);
	}
	
	ctx.beginPath();
	ctx.moveTo(x * sf, y * sf);
	ctx.arc(x * sf, y * sf, 11.5 * sf, (a + Math.PI * (1 - 1/16)), (a + Math.PI * (1 + 1/8)), false);
	ctx.fill();
	
	sf *= 1 / 0.5;
  } else if (icon == "sand gatherer") {
	
	ctx.strokeStyle = "rgb(150, 150, 120)";
	ctx.lineWidth = 2 * sf;
	
	ctx.beginPath();
	ctx.moveTo((x - 10) * sf, (y - 5) * sf);
	ctx.lineTo((x + 10) * sf, (y - 5) * sf);
	ctx.stroke();
	
	ctx.lineWidth = 1.5 * sf;
	
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.beginPath();
		ctx.moveTo((x - 7.5 + gilb * 3.75) * sf, (y - 5) * sf);
		ctx.lineTo((x - 7.5 + gilb * 3.75) * sf, (y - 1.5) * sf);
		ctx.stroke();
	}
	
	var points = [{x: 11, y: -10}, {x: 11, y: 7.5}, {x: 6, y: 11}, {x: -6, y: 11}, {x: -11, y: 7.5}, {x: -11, y: -10}, {x: -5, y: -10}, {x: -5, y: -6}, {x: -9, y: -6}, {x: -9, y: 2.5}, {x: -7.5, y: 6.5}, {x: 7.5, y: 6.5}, {x: 9, y: 2.5}, {x: 9, y: -6}, {x: 5, y: -6}, {x: 5, y: -10}];
	
	ctx.fillStyle = "rgb(150, 150, 90)";
	
	ctx.beginPath();
	for(var gilb = 0; gilb < points.length; gilb ++) {
		if (gilb == 0) {
			ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		} else {
			ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		}
	}
	ctx.fill();
	
	ctx.strokeStyle = "rgb(50, 35, 20)";
	ctx.lineWidth = 1 * sf;
	
	ctx.beginPath();
	for(var gilb = 0; gilb < points.length; gilb ++) {
		if (gilb == 0) {
			ctx.moveTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		} else {
			ctx.lineTo((x + points[gilb].x) * sf, (y + points[gilb].y) * sf);
		}
	}
	ctx.lineTo((x + points[0].x) * sf, (y + points[0].y) * sf);
	ctx.lineTo((x + points[1].x) * sf, (y + points[1].y) * sf);
	ctx.stroke();
  } else if (icon == "refractor") {
	
	var colors = ["rgb(120, 120, 120)", "rgb(60, 60, 60)", "rgb(80, 80, 80)", "rgb(100, 100, 100)"];
	
	var points = [[{x: 4, y: -5}, {x: 7.5, y: 0}, {x: 4, y: 5}, {x: -4, y: 5}, {x: -7.5, y: 0}, {x: -4, y: -5}],
		[{x: 7.5, y: 0}, {x: 7.5, y: 5.5}, {x: 4, y: 10.5}, {x: 4, y: 5}],
		[{x: 4, y: 10.5}, {x: -4, y: 10.5}, {x: -4, y: 5}, {x: 4, y: 5}],
		[{x: -7.5, y: 0}, {x: -7.5, y: 5.5}, {x: -4, y: 10.5}, {x: -4, y: 5}]];
	
	ctx.lineWidth = 1.25 * sf;
	ctx.strokeStyle = "rgb(0, 0, 0)";
	ctx.lineJoin = "bevel";
	
	for(var bilb = 0; bilb < points.length; bilb ++) {
		ctx.fillStyle = colors[bilb];
		
		ctx.beginPath();
		for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
			if (gilb == 0) {
				ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			} else {
				ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			}
		}
		ctx.fill();
		
		ctx.beginPath();
		for(var gilb = 0; gilb < points[bilb].length; gilb ++) {
			if (gilb == 0) {
				ctx.moveTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			} else {
				ctx.lineTo((x + points[bilb][gilb].x) * sf, (y + points[bilb][gilb].y) * sf);
			}
		}
		ctx.lineTo((x + points[bilb][0].x) * sf, (y + points[bilb][0].y) * sf);
		ctx.lineTo((x + points[bilb][1].x) * sf, (y + points[bilb][1].y) * sf);
		ctx.stroke();
	}
	
	ctx.lineJoin = "miter";
  } else if (icon == "director") {
	
	var a = 0;
	if (rotation == "up") {
		a = Math.PI * -0.5;
	} else if (rotation == "down") {
		a = Math.PI * 0.5;
	} else if (rotation == "left") {
		a = Math.PI;
	}
	
	ctx.strokeStyle = "rgb(0, 0, 0)";
	ctx.lineWidth = 9 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI) * 12) * sf, (y + Math.sin(a + Math.PI) * 12) * sf);
	ctx.lineTo((x + Math.cos(a) * 12) * sf, (y + Math.sin(a) * 12) * sf);
	ctx.stroke();
	
	ctx.lineWidth = 8 * sf;
	ctx.beginPath();
	ctx.moveTo((x - 9) * sf, (y - 9) * sf);
	ctx.lineTo((x + 9) * sf, (y + 9) * sf);
	ctx.moveTo((x + 9) * sf, (y - 9) * sf);
	ctx.lineTo((x - 9) * sf, (y + 9) * sf);
	ctx.stroke();
	
	ctx.strokeStyle = "rgb(180, 180, 180)";
	ctx.lineWidth = 7 * sf;
	ctx.beginPath();
	ctx.moveTo((x + Math.cos(a + Math.PI) * 11) * sf, (y + Math.sin(a + Math.PI) * 11) * sf);
	ctx.lineTo((x + Math.cos(a) * 11) * sf, (y + Math.sin(a) * 11) * sf);
	ctx.stroke();
	
	ctx.strokeStyle = "rgb(80, 80, 80)";
	ctx.lineWidth = 6 * sf;
	ctx.beginPath();
	ctx.moveTo((x - 9) * sf, (y - 9) * sf);
	ctx.lineTo((x + 9) * sf, (y + 9) * sf);
	ctx.moveTo((x + 9) * sf, (y - 9) * sf);
	ctx.lineTo((x - 9) * sf, (y + 9) * sf);
	ctx.stroke();
  } else if (icon == "pillar") {
	 
	var a = Math.PI * -0.5;
	
	var colors = ["rgb(60, 0, 0)"];
	var shapes = [[{x: -10, y: -12.5}, {x: 10, y: -12.5}, {x: 6.5, y: -7.5}, {x: 6.5, y: 7.5}, {x: 10, y: 12.5}, {x: -10, y: 12.5}, {x: -6.5, y: 7.5}, {x: -6.5, y: -7.5}]];
	
	for(var l = 0; l < shapes.length; l++) {
		ctx.fillStyle = colors[l];
		ctx.beginPath();
		for(var g = 0; g < shapes[l].length; g++) {
			if (g == 0) {
				ctx.moveTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			} else {
				ctx.lineTo((x + Math.cos(a + Math.PI * 0.5) * shapes[l][g].x + Math.cos(a + Math.PI) * shapes[l][g].y) * sf, (y + Math.sin(a + Math.PI * 0.5) * shapes[l][g].x + Math.sin(a + Math.PI) * shapes[l][g].y) * sf);
			}
		}
		ctx.fill();
	}
	
	var w = 0.6;
	
	var t = 20 / 6;
	
	var v = 13 / 6;
	
	var b = Math.PI * 0.125;
	
	for(var gilb = 0; gilb < 5; gilb ++) {
		ctx.fillStyle = "rgb(" + (200 + 40 * (1 - Math.sin(b)) - Math.abs(2 - gilb) * (40 + 40 * (1 - Math.sin(b)))) + ", " + (60 + Math.abs(2 - gilb) * -20) + ", 10)";
		ctx.beginPath();
		ctx.moveTo((x - 10 + t * (gilb + 1) + w) * sf, (y - 12.5) * sf);
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y - 7.5) * sf);
		b += Math.PI * 0.16;
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) + w) * sf, (y + 7.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) + w) * sf, (y + 12.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y + 12.5) * sf);
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y + 7.5) * sf);
		b += Math.PI * 0.16;
		ctx.lineTo((x - (6 + Math.sin(b)) + v * (gilb + 1) - w) * sf, (y - 7.5) * sf);
		ctx.lineTo((x - 10 + t * (gilb + 1) - w) * sf, (y - 12.5) * sf);
		ctx.fill();
		
		b += Math.PI * 0.16;
	}
  }
}




//player.shopPool
var shopPage = 1;
var showingInfo = false;
var hasMadePlatform = false;
var tempPlat = new platform(6, 1, 12, 12, "imaginary");
var actionList = [];
var actionCd = 0;
var currentAction = 0;
var drawingEot = false;
var drawingAction = false;
var infoXOffset = 0;
var infoYOffset = 0;
var displayInfo = function(type) {
  if (type == "pipe") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(255, 30, 20)";
    ctx.fillRect(225 * sf, 75 * sf, 112.5 * sf, 12.5 * sf);
    ctx.fillRect(225 * sf, 187.5 * sf, 125* sf, 12.5 * sf);
    ctx.fillRect(225 * sf, 75 * sf, 12.5 * sf, 112.5 * sf);
    ctx.fillRect(337.5 * sf, 75 * sf, 12.5 * sf, 125 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Pipe info: 2HP, Tier 0, 10 scrap.", 170 * sf, 425 * sf);
    ctx.fillText("One of the basic components of", 170 * sf, 445 * sf);
    ctx.fillText("the game. Used to transport items", 170 * sf, 460 * sf);
    ctx.fillText("between pieces. Use efficiently.", 170 * sf, 475 * sf);

    if (drawingEot) {
      var a = actionList[currentAction - 1];
      tempPlat.grid[a.x - 11][a.y - 5].eotDraw(a.x * 25 - 25, a.y * 25 - 25);
    }
    if (!hasMadePlatform) {
      infoXOffset = 11;
      infoYOffset = 5;
      tempPlat = new platform(10, 4, 3, 3, "imaginary");
      platforms.push(tempPlat);
      hasMadePlatform = true;
      //"straight", "lturn", "rturn", "2meetcenter", "2meetl", "2meetr", "3meet", "end"
      actionList = [{action: "place", type: "p1 base storage", variant: 1, direction: "up", x: 12, y: 7, cd: 4},
      {action: "place", type: "p1 base", variant: 1, direction: "up", x: 13, y: 7, cd: 4},
       {action: "place", type: "chest", variant: 1, direction: "up", x: 11, y: 5, cd: 40},
       {action: "place", type: "pipe", variant: 3, direction: "right", x: 12, y: 5, cd: 15},
       {action: "place", type: "pipe", variant: 1, direction: "down", x: 12, y: 6, cd: 30},
       {action: "end turn", x: 12, y: 5, cd: 15},
       {action: "end turn", x: 12, y: 6, cd: 15},
       {action: "wait", cd: 30}];
      currentAction = 0;
    }
  } else if (type == "chest") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(255, 30, 20)";
    ctx.fillRect(225 * sf, 50 * sf, 112.5 * sf, 12.5 * sf);
    ctx.fillRect(225 * sf, 187.5 * sf, 125* sf, 12.5 * sf);
    ctx.fillRect(225 * sf, 50 * sf, 12.5 * sf, 150 * sf);
    ctx.fillRect(337.5 * sf, 50 * sf, 12.5 * sf, 150 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Chest info: 4HP, Tier 1, 25 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("Can store up to 5 items. Useful", 170 * sf, 445 * sf);
    ctx.fillText("for storing gold and alloys.", 170 * sf, 460 * sf);
    if (!hasMadePlatform) {
      infoXOffset = 11;
      infoYOffset = 4;
      tempPlat = new platform(10, 3, 3, 4, "imaginary");
      platforms.push(tempPlat);
      hasMadePlatform = true;
      //"straight", "lturn", "rturn", "2meetcenter", "2meetl", "2meetr", "3meet", "end"
      actionList = [{action: "place", type: "rock", variant: 1, direction: "up", x: 13, y: 5, cd: 4},
      {action: "place", type: "chest", variant: 1, direction: "up", x: 12, y: 7, cd: 20},
      {action: "place", type: "harvester", variant: 1, direction: "right", x: 12, y: 5, cd: 15},
       {action: "place", type: "generator", variant: 1, direction: "up", x: 11, y: 6, cd: 25},
       {action: "place", type: "pipe", variant: 3, direction: "up", x: 11, y: 5, cd: 10},
       {action: "place", type: "pipe", variant: 1, direction: "down", x: 12, y: 6, cd: 40},
       {action: "end turn", x: 11, y: 6, cd: 15},
       {action: "end turn", x: 11, y: 5, cd: 15},
       {action: "end turn", x: 12, y: 5, cd: 15},
       {action: "end turn", x: 12, y: 6, cd: 15},
       {action: "wait", cd: 30},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 11, finalY: 5, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 12, finalY: 5, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 13, finalY: 5, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 11, finalY: 6, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 12, finalY: 6, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 13, finalY: 6, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 11, finalY: 7, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 12, finalY: 7, height: -100, secondaryDmg: 1}, cd: 2},
       {action: "projectile", type: "artillery shell", x: 13, y: 5, dmg: 2, other: {finalX: 13, finalY: 7, height: -100, secondaryDmg: 1}, cd: 45},
       {action: "place", type: "p1 base storage", variant: 1, direction: "up", x: 12, y: 7, cd: 4},
       {action: "place", type: "p1 base", variant: 1, direction: "up", x: 13, y: 7, cd: 12},
       {action: "place", type: "generator", variant: 1, direction: "up", x: 13, y: 5, cd: 4},
       {action: "place", type: "generator", variant: 1, direction: "up", x: 11, y: 5, cd: 12},
       {action: "place", type: "pipe", variant: 2, direction: "up", x: 13, y: 4, cd: 4},
       {action: "place", type: "pipe", variant: 3, direction: "up", x: 11, y: 4, cd: 12},
       {action: "place", type: "alpha ray", variant: 1, direction: "down", x: 12, y: 4, cd: 30},
       {action: "end turn", x: 13, y: 5, cd: 15},
       {action: "end turn", x: 13, y: 4, cd: 15},
       {action: "end turn", x: 11, y: 5, cd: 15},
       {action: "end turn", x: 11, y: 4, cd: 15},
       {action: "end turn", x: 12, y: 4, cd: 15},
       {action: "wait", cd: 30},
       {action: "place", type: "chest", x: 12, y: 6, cd: 25},
       {action: "action", x: 12, y: 4, cd: 120},
       {action: "wait", cd: 30}
       ];
      currentAction = 0;
    }
  } else if (type == "generator") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Generator: 3HP, Tier 0, 30 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("One of the most useful tier 0", 170 * sf, 445 * sf);
    ctx.fillText("items. Produces 1 energy per", 170 * sf, 460 * sf);
    ctx.fillText("turn. Can auto-output.", 170 * sf, 475 * sf);
  } else if (type == "devastator") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Devast.: 5HP, Tier 1, 45 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("The first heavy hitter. Consumes", 170 * sf, 445 * sf);
    ctx.fillText("3 energy to shoot a beam 8 tiles", 170 * sf, 460 * sf);
    ctx.fillText("ahead. 3 dmg, inf pierce.", 170 * sf, 475 * sf);
  } else if (type == "harvester") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Harvester: 4HP, Tier 1, 40 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("@EOT: spend 1 energy to harvest", 170 * sf, 445 * sf);
    ctx.fillText("1 resource from the tile in front.", 170 * sf, 460 * sf);
    ctx.fillText("Can auto-output.", 170 * sf, 475 * sf);
  } else if (type == "appraiser") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("App. info: 3HP, Tier 1, 35 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("When an item is inside, it will", 170 * sf, 445 * sf);
    ctx.fillText("generate scrap at end of turn", 170 * sf, 460 * sf);
    ctx.fillText("based on the item's value.", 170 * sf, 475 * sf);
  } else if (type == "chipper") {
    ctx.fillStyle = "rgb(170, 170, 170)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Chipper: 2HP, Tier 0, 25 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("When activated, uses one energy", 170 * sf, 445 * sf);
    ctx.fillText("to shoot a 1 damage laser with", 170 * sf, 460 * sf);
    ctx.fillText("3 tiles of range. Not great.", 170 * sf, 475 * sf);
  } else if (type == "cannon") {
    ctx.fillStyle = "rgb(100, 170, 220)";
    ctx.fillRect(160 * sf, 405 * sf, 330 * sf, 85 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Cannon: 3HP, Tier 2, 45 scrap.", 163 * sf, 425 * sf);
    ctx.fillText("Consumes one stone to shoot a", 170 * sf, 445 * sf);
    ctx.fillText("2 damage cannonball. Can only", 170 * sf, 460 * sf);
    ctx.fillText("fire diagonally.", 170 * sf, 475 * sf);
  }
  if (drawingEot) {
    var a = actionList[currentAction - 1];
    tempPlat.grid[a.x - infoXOffset][a.y - infoYOffset].eotDraw(a.x * 25 - 25, a.y * 25 - 25);
  }
  if (drawingAction) {
    var a = actionList[currentAction - 1];
    tempPlat.grid[a.x - infoXOffset][a.y - infoYOffset].actionDraw(a.cd - actionCd, a.x * 25 - 25, a.y * 25 - 25, true);
  }
  if (actionCd <= 0) {
    if (currentAction >= actionList.length) {
      resetInfo(20);
    } else {
      var a = actionList[currentAction];
      actionCd = a.cd;
      if (a.action == "place") {
        if (tempPlat) {
          var p = new piece(a.x, a.y, a.type, a.variant, a.direction, "not applicable", "imaginary");
          tempPlat.grid[a.x - infoXOffset][a.y - infoYOffset] = p;
        }
      } else if (a.action == "projectile") {
        projs.push(new proj(a.x, a.y, a.dmg, a.type, 1, "imaginary", a.other));
      }
      if (a.action == "end turn") {
        drawingEot = true;
      } else if (drawingEot) {
        drawingEot = false;
        tempPlat.grid[actionList[currentAction - 1].x - infoXOffset][actionList[currentAction - 1].y - infoYOffset].eot();
      }
      if (a.action == "action") {
        if (!drawingAction) {
          tempPlat.grid[a.x - infoXOffset][a.y - infoYOffset].action();
          drawingAction = true;
        }
      } else if (drawingAction) {
        drawingAction = false;
      }
      currentAction ++;
    }
  }
  actionCd --;
};

var resetInfo = function(amount) {
  actionCd = amount;
  currentAction = 0;
  hasMadePlatform = false;
  drawingEot = false;
  drawingAction = false;
  actionList = [];
  for(var dick = 0; dick < platforms.length; dick ++) {
    if (platforms[dick].level == "imaginary") {
      platforms.splice(dick, 1);
      dick --;
    }
  }
}
var currentInfo = 0;
//index of player.shopPool
var selectedItem = 0;



var shop = function() {
  ctx.fillStyle = "rgb(160, 20, 10)";
  ctx.fillRect(155 * sf, 400 * sf, 340 * sf, 95 * sf);
  
  var p;
  var s;
  if (activePlayer == 1) {
    p = p1;
    s = p1.shopPool;
  } else {
    p = p2;
    s = p2.shopPool;
  }




  ctx.fillStyle = "rgb(150, 100, 120)";
  //info
  ctx.fillRect(160 * sf, 405 * sf, 100 * sf, 85 * sf);




  //buttons
  ctx.fillStyle = "rgb(150, 100, 120)";
  ctx.fillRect(265 * sf, 405 * sf, 30 * sf, 85 * sf);
  
  ctx.fillStyle = "rgb(20, 20, 20)";
  ctx.beginPath();
  ctx.moveTo(268 * sf, 447.5 * sf);
  ctx.lineTo(290 * sf, 410 * sf);
  ctx.lineTo(290 * sf, 485 * sf);
  ctx.fill();
  
  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1 * sf;
  var pages = Math.ceil(s.length / 8);
  if (mouseInside(265 * sf, 405 * sf, 30 * sf, 85 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
      md = false;
      if (shopPage == 1) {
        shopPage = pages;
      } else {
        shopPage --;
      }
    }
  }
  ctx.strokeRect(265 * sf, 405 * sf, 30 * sf, 85 * sf);




  ctx.fillStyle = "rgb(150, 100, 120)";
  ctx.fillRect(460 * sf, 405 * sf, 30 * sf, 85 * sf);
  
  ctx.fillStyle = "rgb(20, 20, 20)";
  ctx.beginPath();
  ctx.moveTo(487 * sf, 447.5 * sf);
  ctx.lineTo(465 * sf, 410 * sf);
  ctx.lineTo(465 * sf, 485 * sf);
  ctx.fill();
  
  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1 * sf;
  if (mouseInside(460 * sf, 405 * sf, 30 * sf, 85 * sf)) {
    ctx.lineWidth = 3 * sf;
    if (md) {
      md = false;
      if (shopPage == pages) {
        shopPage = 1;
      } else {
        shopPage ++;
      }
    }
  }
  ctx.strokeRect(460 * sf, 405 * sf, 30 * sf, 85 * sf);




  for(var i = 0; i < 4; i++) {
    for(var j = 0; j < 2; j++) {
      if (s.length > (i + (j * 4) + (shopPage - 1) * 8)) {
        ctx.fillStyle = "rgb(150, 100, 120)";
        ctx.fillRect((300 + i * 40) * sf, (410 + j * 40) * sf, 35 * sf, 35 * sf);
        if ((i + (j * 4) + (shopPage - 1) * 8) == selectedItem) {
          ctx.strokeStyle = "rgb(200, 160, 30)";
          ctx.lineWidth = 2 * sf;
          ctx.strokeRect((300 + i * 40) * sf, (410 + j * 40) * sf, 35 * sf, 35 * sf);
        } else {
          ctx.strokeStyle = "rgb(40, 40, 40)";
          ctx.lineWidth = 1 * sf;
          if (mouseInside((300 + i * 40) * sf, (410 + j * 40) * sf, 35 * sf, 35 * sf)) {
            ctx.lineWidth = 2 * sf;
            ctx.strokeStyle = "rgb(0, 0, 0)";
            if (md) {
             md = false;
             selectedItem = (i + (j * 4) + (shopPage - 1) * 8);
            }
          }
          ctx.strokeRect((300 + i * 40) * sf, (410 + j * 40) * sf, 35 * sf, 35 * sf);
        }
        drawIcon(s[(i + (j * 4) + (shopPage - 1) * 8)], 317.5 + i * 40, 427.5 + j * 40);
      } else {
        ctx.fillStyle = "rgb(40, 0, 0)";
        ctx.fillRect((300 + i * 40) * sf, (410 + j * 40) * sf, 35 * sf, 35 * sf);
      }




    }
  }




  if (s[selectedItem]) {
    var tempo = {cost: 0};
    if (s[selectedItem] == "pipe") {
      tempo.cost = 10;
    } else if (s[selectedItem] == "chest") {
      tempo.cost = 25;
    } else if (s[selectedItem] == "generator") {
      tempo.cost = 30;
    } else if (s[selectedItem] == "devastator") {
      tempo.cost = 70;
    } else if (s[selectedItem] == "harvester") {
      tempo.cost = 40;
    } else if (s[selectedItem] == "appraiser") {
      tempo.cost = 20;
    } else if (s[selectedItem] == "chipper") {
      tempo.cost = 25;
    } else if (s[selectedItem] == "cannon") {
      tempo.cost = 45;
    } else if (s[selectedItem] == "jumper") {
      tempo.cost = 15;
    } else if (s[selectedItem] == "drill s") {
      tempo.cost = 50;
    } else if (s[selectedItem] == "piercer") {
      tempo.cost = 40;
    } else if (s[selectedItem] == "alpha ray") {
      tempo.cost = 35;
    } else if (s[selectedItem] == "smelter") {
      tempo.cost = 60;
    } else if (s[selectedItem] == "mosquito") {
      tempo.cost = 12 + p.liquidCosts.mosquito;
    } else if (s[selectedItem] == "drill m") {
      tempo.cost = 80;
    } else if (s[selectedItem] == "artillery") {
      tempo.cost = 150;
    } else if (s[selectedItem] == "passive healer") {
      tempo.cost = 60;
    } else if (s[selectedItem] == "alloy healer") {
      tempo.cost = 18;
    } else if (s[selectedItem] == "firing array bp") {
      tempo.cost = 30;
    } else if (s[selectedItem] == "woodcutter") {
      tempo.cost = 48;
    } else if (s[selectedItem] == "polluter") {
      tempo.cost = 40;
    } else if (s[selectedItem] == "jailbreak") {
      tempo.cost = 95;
    } else if (s[selectedItem] == "sand gatherer") {
      tempo.cost = 25;
    } else if (s[selectedItem] == "refractor") {
      tempo.cost = 40;
    } else if (s[selectedItem] == "force converter") {
      tempo.cost = 42;
    } else if (s[selectedItem] == "perfect") {
      tempo.cost = 45;
    } else if (s[selectedItem] == "director") {
	  tempo.cost = 24;
	} else if (s[selectedItem] == "pillar") {
	  tempo.cost = 65;
	}
	
	selectedType = s[selectedItem];
	
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(s[selectedItem], 207.5 * sf, 420 * sf);
    ctx.font = (14 * sf) + "px Courier New";
    ctx.textAlign = "left";
    if (p.scrap < tempo.cost) {
      ctx.fillStyle = "rgb(200, 0, 0)";
    }
    ctx.fillText("Cost: " + tempo.cost, 165 * sf, 435 * sf);




    ctx.fillStyle = "rgb(180, 120, 130)";
    ctx.fillRect(165 * sf, 440 * sf, 90 * sf, 20 * sf);
    ctx.fillRect(165 * sf, 465 * sf, 90 * sf, 20 * sf);




    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (16 * sf) + "px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("Info", 210 * sf, 454 * sf);
    ctx.fillText("Buy", 210 * sf, 479 * sf);




    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(165 * sf, 440 * sf, 90 * sf, 20 * sf)) {
      ctx.lineWidth = 2 * sf;
      if (md) {
        md = false;
		if (directions.ctrl) {
			directions.ctrl = false;
		} else {
        	directions.ctrl = true;
		}
        selectedType = s[selectedItem];
      }
    }
    ctx.strokeRect(165 * sf, 440 * sf, 90 * sf, 20 * sf);




    ctx.lineWidth = 1 * sf;
    if (mouseInside(165 * sf, 465 * sf, 90 * sf, 20 * sf)) {
      ctx.lineWidth = 2 * sf;
      if (md) {
        md = false;
        if (p.scrap >= tempo.cost) {
          p.scrap -= tempo.cost;
			
		  if (s[selectedItem] == "mosquito") {
		  	p.liquidCosts.mosquito += 6;
		  }
			
          var found = false;
          for(var i = 0; i < p.items.length; i++) {
            if (p.items[i].item == s[selectedItem]) {
              found = true;
              p.items[i].amount ++;
              break;
            }
          }
          if (!found) {
            p.items.push({item: s[selectedItem], amount: 1});
          }
        }
      }
    }
    ctx.strokeRect(165 * sf, 465 * sf, 90 * sf, 20 * sf);




  }
  if (showingInfo) {
    if (md) {
      md = false;
      showingInfo = false;
      resetInfo(0);
    } else {
      displayInfo(currentInfo);
    }
  }




  //x button
  ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
  	ctx.lineWidth = 3 * sf
    if (md) {
    	mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
};




var selectedPiece = 0;
var hasSelected = false;
var rotPieces = [];
var rotTimeRotationFunction = 0;
var rotation = function() {
  rotTimeRotationFunction ++;
  ctx.fillStyle = "rgb(140, 80, 180)";
  ctx.fillRect(155 * sf, 400 * sf, 340 * sf, 95 * sf);




  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.font = (20 * sf) + "px Courier New";
  ctx.textAlign = "left";
  ctx.fillText("Rotation menu :3", 162 * sf, 422 * sf);




  if (activePlayer == 1) {
    rl = p1.rotationsLeft;
  } else {
    rl = p2.rotationsLeft;
  }
  //}




  //if locked
  if (locked) {
  	ctx.strokeStyle = "rgb(50, 20, 65)";
    ctx.lineWidth = 2 * sf;
    ctx.strokeRect(((lock.x - 1) * 25) * sf, ((lock.y - 1) * 25) * sf, 25 * sf, 25 * sf);




    var c = false;
    for(var i = 0; i < rotPieces.length; i++) {
      if (rotPieces[i].x == lock.x && rotPieces[i].y == lock.y) {
        c = true;
        break;
      }
    }




    if (c) {
      ctx.textAlign = "left";
      ctx.font = (16 * sf) + "px Courier New";
      ctx.fillText("Rotating!! :3", 162 * sf, 445 * sf);
      ctx.fillText("Current direction: " + target.direction, 162 * sf, 463 * sf);
      var v = returnVariant(target.type);
      if (!v) {
        v = "N/A";
      } else {
        v = v[target.variant - 1];
      }
      ctx.fillText("Current variant: " + v, 162 * sf, 481 * sf);
      var ao = rotTimeRotationFunction * Math.PI * 0.015;




      ctx.fillStyle = "rgb(200, 125, 240)";
      ctx.fillRect(405 * sf, 405 * sf, 85 * sf, 85 * sf);
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 8 * sf;
      ctx.beginPath();
      ctx.arc(447.5 * sf, 447.5 * sf, 30 * sf, Math.PI * 0.25 + ao, Math.PI * 1.75 + ao, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo((447.5 + Math.cos(Math.PI * 1.75 + ao) * 36) * sf, (447.5 + Math.sin(Math.PI * 1.75 + ao) * 36) * sf);
      ctx.lineTo((447.5 + Math.cos(Math.PI * 1.75 + ao) * 20) * sf, (447.5 + Math.sin(Math.PI * 1.75 + ao) * 20) * sf);
      ctx.lineTo((447.5 + Math.cos(Math.PI * 1.9 + ao) * 30) * sf, (447.5 + Math.sin(Math.PI * 1.9 + ao) * 30) * sf);
      //ctx.lineTo(447.5 + Math.cos(Math.PI * 1.75) * 40, 447.5 + Math.sin(Math.PI * 1.75) * 40);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.beginPath();
      ctx.moveTo((447.5 + Math.cos(Math.PI * 1.75 + ao) * 36) * sf, (447.5 + Math.sin(Math.PI * 1.75 + ao) * 36) * sf);
      ctx.lineTo((447.5 + Math.cos(Math.PI * 1.75 + ao) * 20) * sf, (447.5 + Math.sin(Math.PI * 1.75 + ao) * 20) * sf);
      ctx.lineTo((447.5 + Math.cos(Math.PI * 1.9 + ao) * 30) * sf, (447.5 + Math.sin(Math.PI * 1.9 + ao) * 30) * sf);
      ctx.fill();




      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1 * sf;
      if (mouseInside(405 * sf, 405 * sf, 85 * sf, 85 * sf)) {
        ctx.lineWidth = 3 * sf;
        if (md) {
          md = false;
          if (target.direction) {
            if (target.direction == "up") {
              target.direction = "right";
            } else if (target.direction == "right") {
              target.direction = "down";
            } else if (target.direction == "down") {
              target.direction = "left";
            } else {
              target.direction = "up";
            }
			if (isMultiplayer) {
				send_action("rotate", {x: target.x, y: target.y, newRot: target.direction})
			}
            if (target.hasSpecialRot != undefined) {
              if (target.hasSpecialRot) {
                target.specialRot();
              }
            }
          }
          if (target.flashValues != undefined) {
            target.flashValues();
          }
          console.log("FLASHED VALUES")
        }
      }
      ctx.strokeRect(405 * sf, 405 * sf, 85 * sf, 85 * sf);




      ctx.fillStyle = "rgb(160, 30, 90)";
      ctx.fillRect(360 * sf, 405 * sf, 40 * sf, 40 * sf);
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.beginPath();
      ctx.moveTo(365 * sf, 410 * sf);
      ctx.lineTo(371 * sf, 410 * sf);
      ctx.lineTo(380 * sf, 435 * sf);
      ctx.lineTo(389 * sf, 410 * sf);
      ctx.lineTo(395 * sf, 410 * sf);
      ctx.lineTo(385 * sf, 440 * sf);
      ctx.lineTo(375 * sf, 440 * sf);
      ctx.fill();




      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1 * sf;
      if (mouseInside(360 * sf, 405 * sf, 40 * sf, 40 * sf)) {
        ctx.lineWidth = 2 * sf;
        if (md) {
          md = false;
          var v = returnVariant(target.type);
          console.log(target.variant);
          if (v) {
            if (target.variant < v.length) {
              target.variant ++;
            } else {
              target.variant = 1;
            }
			if (isMultiplayer) {
				send_action("changeVariant", {x: target.x, y: target.y, newVariant: target.variant});
			}
            console.log("FLASHED VALUES")
            target.flashValues();
          }
        }
      }
      
      ctx.strokeRect(360 * sf, 405 * sf, 40 * sf, 40 * sf);
      
    } else if (rl > 0) {
      ctx.font = (16 * sf) + "px Courier New";
      ctx.fillText("Rotations left: " + rl, 162 * sf, 445 * sf);




      ctx.fillStyle = "rgb(200, 125, 240)";
      ctx.fillRect(165 * sf, 455 * sf, 140 * sf, 30 * sf);
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.font = (16 * sf) + "px Courier New";
      ctx.textAlign = "center";
      ctx.fillText("Rotate piece", 232 * sf, 472 * sf);
      ctx.strokeStyle = "rgb(0, 0, 0)";
      ctx.lineWidth = 1 * sf;
      if (mouseInside(165 * sf, 455 * sf, 140 * sf, 30 * sf)) {
        ctx.lineWidth = 2 * sf;
        if (md) {
          if (activePlayer == 1) {
            p1.rotationsLeft --;
          } else {
            p2.rotationsLeft --;
          }
          md = false;
          rotPieces.push({x: lock.x, y: lock.y});
        }
      }
      ctx.strokeRect(165 * sf, 455 * sf, 140 * sf, 30 * sf);
    }
    ctx.fillStyle = "rgb(0, 0, 0)";
    
  }
  //detection
  if (accessPoint(Math.ceil(mx / (25 * sf)), Math.ceil(my / (25 * sf))) != null && !locked) {
  	var x = Math.ceil(mx / (25 * sf))
    var y = Math.ceil(my / (25 * sf))
    lock.x = x;
    lock.y = y;
    ctx.strokeStyle = "rgba(50, 20, 65, 0.6)";
    ctx.lineWidth = 2 * sf;
    ctx.strokeRect((x * 25 - 25) * sf, (y * 25 - 25) * sf, 25 * sf, 25 * sf);
    var object = accessPoint(lock.x, lock.y);
    if (object) {
    	target = object;
      if (md && object.player == activePlayer) {
      	md = false;
      	locked = true;
      }
    } else {
    	target = 0;
    }
  } else if (!locked) {
  	target = 0;
  } else if (md && mouseInside(0, 0, 500 * sf, 400 * sf)) {
  	
    locked = false;
  }




  //x button
  ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf);
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
  	ctx.lineWidth = 3 * sf
    if (md) {
    	mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
};




var deleting = function() {
  ctx.fillStyle = "rgb(80, 20, 30)";
  ctx.fillRect(155 * sf, 400 * sf, 340 * sf, 95 * sf);




  ctx.fillStyle = "rgb(255, 255, 0)";
  ctx.font = (20 * sf) + "px Courier New";
  ctx.textAlign = "left";
  ctx.fillText("Deleting menu", 162 * sf, 422 * sf);




  if (accessPoint(Math.ceil(mx / (25 * sf)), Math.ceil(my / (25 * sf))) != null && !locked) {
  	var x = Math.ceil(mx / (25 * sf))
    var y = Math.ceil(my / (25 * sf))
    lock.x = x;
    lock.y = y;
    ctx.strokeStyle = "rgba(80, 20, 10, 0.4)";
    ctx.lineWidth = 4 * sf;
    ctx.strokeRect((x * 25 - 25) * sf, (y * 25 - 25) * sf, 25 * sf, 25 * sf);
    var object = accessPoint(lock.x, lock.y);
    if (object) {
      if (object.isPointer) {
        object = object.pointer;
      }
    	target = object;
      if (md && object.player == activePlayer) {
      	md = false;
      	locked = true;
      }
    } else {
    	target = 0;
    }
  } else if (!locked) {
  	target = 0;
  } else if (md && mouseInside(0, 0, 500 * sf, 400 * sf)) {
  	md = false;
    locked = false;
  }




  if (locked) {
    ctx.strokeStyle = "rgb(50, 20, 65)";
    ctx.lineWidth = 3;
    ctx.strokeRect((lock.x * 25 - 25) * sf, (lock.y * 25 - 25) * sf, 25 * sf, 25 * sf);




    ctx.fillStyle = "rgb(160, 50, 100)";
    ctx.fillRect(160 * sf, 460 * sf, 100 * sf, 30 * sf);
    ctx.fillRect(265 * sf, 460 * sf, 100 * sf, 30 * sf);




    ctx.fillStyle = "rgb(255, 255, 0)";
    ctx.font = (15 * sf) + "px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("Selected: " + target.type, 162 * sf, 440 * sf);
    ctx.textAlign = "center";
    ctx.fillText("Repackage", 210 * sf, 477 * sf);
    ctx.fillText("Demolish", 315 * sf, 477 * sf);


    if (rotActivated) {
      rotActivated = false;
      if (!target.isComposite && !target.hasBeenDamaged && target.player == activePlayer && !target.noRepackage) {
        md = false;
        if (target.isRepackaging) {
          md = false;
          target.isRepackaging = false;
          target = 0;
          locked = false;
			if (isMultiplayer) {
				send_action("changeRepackaging", {x: target.x, y: target.y, isRepackaging: false});
			}
        } else {
          target.repackage();
			if (isMultiplayer) {
				send_action("changeRepackaging", {x: target.x, y: target.y, isRepackaging: true});
			}
        }
        target = 0;
        locked = false;
      }
    }

    ctx.strokeStyle = "rgb(200, 160, 20)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(160 * sf, 460 * sf, 100 * sf, 30 * sf)) {
      ctx.lineWidth = 2 * sf;
      ctx.fillStyle = "rgb(200, 70, 130)";
      ctx.fillRect(375 * sf, 450 * sf, 110 * sf, 40 * sf);
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.font = (12 * sf) + "px Courier New";
      ctx.textAlign = "left";
      ctx.fillText("Takes one turn,", 377 * sf, 460 * sf);
      ctx.fillText("but you get the", 377 * sf, 472 * sf);
      ctx.fillText("piece back.", 377 * sf, 484 * sf);




      if (md) {
        if (!target.isComposite && !target.hasBeenDamaged && target.player == activePlayer) {
          md = false;
          if (target.isRepackaging) {
            md = false;
            target.isRepackaging = false;
            target = 0;
            locked = false;
			  if (isMultiplayer) {
				send_action("changeRepackaging", {x: target.x, y: target.y, isRepackaging: false});
			}
          } else {
            target.repackage();
			  if (isMultiplayer) {
				send_action("changeRepackaging", {x: target.x, y: target.y, isRepackaging: true});
			}
          }
          target = 0;
          locked = false;
        }
      }
    }
    ctx.strokeRect(160 * sf, 460 * sf, 100 * sf, 30 * sf);




    ctx.strokeStyle = "rgb(200, 160, 20)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(265 * sf, 460 * sf, 100 * sf, 30 * sf)) {
      ctx.lineWidth = 2 * sf;
      ctx.fillStyle = "rgb(200, 70, 130)";
      ctx.fillRect(375 * sf, 450 * sf, 110 * sf, 40 * sf);
      ctx.fillStyle = "rgb(0, 0, 0)";
      ctx.font = "12px Courier New";
      ctx.textAlign = "left";
      ctx.fillText("Instant, but", 377 * sf, 460 * sf);
      ctx.fillText("the piece is", 377 * sf, 472 * sf);
      ctx.fillText("not returned.", 377 * sf, 484 * sf);




      if (md && target.player == activePlayer) {
        for(var i = 0; i < 40; i++) {
          var angle = i * Math.PI / 20;
          particles.push(new particle(target.x * 25 - 12.5, target.y * 25 - 12.5, 4 + rand(4), 45, {velocity: {mx: Math.cos(angle) * (1 + rand(3)), my: Math.sin(angle) * (1 + rand(3))}, color: "rgb(" + (100 + ran(155)) + ", " + (50 + ran(105)) + ", " + (20 + ran(60)) + ")", shape: "circle"}))
        }
        md = false;
        target.demolish();
		if (isMultiplayer) {
			send_action("demolish", {x: target.x, y: target.y});
		}
        target = 0;
        locked = false;
      }
    }
    ctx.strokeRect(265 * sf, 460 * sf, 100 * sf, 30 * sf);
  }
  
  //x button
  ctx.fillStyle = "rgb(220, 40, 20)"
  ctx.fillRect(450 * sf, 365 * sf, 30 * sf, 30 * sf);
  
  ctx.strokeStyle = "rgb(0, 0, 0)"
  ctx.lineWidth = 3 * sf;
  ctx.beginPath()
  ctx.moveTo(455 * sf, 370 * sf)
  ctx.lineTo(475 * sf, 390 * sf)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(475 * sf, 370 * sf)
  ctx.lineTo(455 * sf, 390 * sf)
  ctx.stroke()
  ctx.lineWidth = 1 * sf
  if (mouseInside(450 * sf, 365 * sf, 30 * sf, 30 * sf)) {
  	ctx.lineWidth = 3 * sf
    if (md) {
    	mode = "none";
    }
  }
  ctx.strokeRect(450 * sf, 365 * sf, 30 * sf, 30 * sf)
};

var moverPiece = 0;

var movingAnim = 0;
var mdAnim = 0;

var activeMover = 0;

var isMovingPiece = false;
var pieceMoving = 0;

var moving = function() {
	var movingAnimTime = 30;
	
	if (activeMover) {
		if (activeMover.type == "pillar") {
			if (!isMovingPiece) {
				for(var i = 0; i < activeMover.movableTiles.length; i++) {
					var t = activeMover.movableTiles[i];
					var fx = activeMover.x + t.x;
					var fy = activeMover.y + t.y;
					if (mouseInside((fx - 1) * 25 * sf, (fy - 1) * 25 * sf, 25 * sf, 25 * sf) && !isMovingPiece && md && accessPoint(fx, fy, activeMover.level)) {
						pieceMoving = accessPoint(fx, fy, activeMover.level);
						if ((pieceMoving.player == activeMover.player || activeMover.specialMovesLeft > 0) && pieceMoving.isMovable != false) {
							isMovingPiece = true;
							pieceMoving.drawOnTop = true;
							pieceMoving.hasDrawOffset = true;
							if (pieceMoving.player != activeMover.player) {
								activeMover.specialMovesLeft --;
							}
						}
					}
				}
			} else {
				var basex = pieceMoving.x * 25 - 25;
				var basey = pieceMoving.y * 25 - 25;
				pieceMoving.drawOffset = {x: (mx / sf) - basex - 12.5, y: (my / sf) - basey - 12.5};
				if (!md) {
					var hasFound = false;
					for(var i = 0; i < activeMover.movableTiles.length; i++) {
						var t = activeMover.movableTiles[i];
						var fx = activeMover.x + t.x;
						var fy = activeMover.y + t.y;
						if (mouseInside((fx - 1) * 25 * sf, (fy - 1) * 25 * sf, 25 * sf, 25 * sf)) {
							var tr = accessPoint(fx, fy);
							if (tr == "0") {
								hasFound = true;
								var p = getCoordsOnPlatform(fx, fy);
								
								var originalpos = {x: pieceMoving.x, y: pieceMoving.y};
								
								if (isMultiplayer) {
									send_action("movePiece", {piecePos: originalpos, newPos: {x: fx, y: fy}});
								}
								
								pieceMoving.x = p.x + p.platform.x;
								pieceMoving.y = p.y + p.platform.y;
								pieceMoving.drawOffset = {x: 0, y: 0};
								pieceMoving.hasDrawOffset = false;
								pieceMoving.drawOnTop = false;
								isMovingPiece = false;
								
								p.platform.grid[p.x - 1][p.y - 1] = pieceMoving;
								
								if (pieceMoving.hasMovementUpdate) {
									pieceMoving.movementUpdate();
								}
								
								var p = getCoordsOnPlatform(originalpos.x, originalpos.y);
								p.platform.grid[p.x - 1][p.y - 1] = 0;
								
								
								
								break;
								
							}
						}
					}
					if (!hasFound) {
						pieceMoving.drawOffset = {x: 0, y: 0};
						pieceMoving.hasDrawOffset = false;
						pieceMoving.drawOnTop = false;
						isMovingPiece = false;
					}
				}
			}
			
			//art
			ctx.fillStyle = "rgb(180, 20, 50)";
			movingAnim ++;
			if (md) {
				if (mdAnim <= movingAnimTime) {
					mdAnim ++;
				}
			} else {
				if (mdAnim > 0) {
					mdAnim --;
				}
			}
			//x, y, size, angle
			var tendrils = [];
			
			var tparams = [{x: (mx / sf), y: (my / sf) - 12.5, radius: 11, sAngle: 0, angleStep: Math.PI * 0.1, sSize: 6, sizeStep: -1.5, numSteps: 5},
				{x: (mx / sf), y: (my / sf) + 12.5, radius: 14, sAngle: Math.PI, angleStep: Math.PI * 0.13, sSize: 7.5, sizeStep: -7.5 / 4, numSteps: 5},
				{x: (mx / sf), y: (my / sf) - 12.5, radius: 11, sAngle: Math.PI, angleStep: Math.PI * -0.1, sSize: 6, sizeStep: -1.5, numSteps: 5},
				{x: (mx / sf), y: (my / sf) + 12.5, radius: 14, sAngle: 0, angleStep: Math.PI * -0.13, sSize: 7.5, sizeStep: -7.5 / 4, numSteps: 5}];
			for(var i = 0; i < tparams.length; i++) {
				var t = tparams[i];
				tendrils.push([]);
				var a = t.sAngle;
				var size = t.sSize;
				for(var j = 0; j < t.numSteps; j++) {
					tendrils[tendrils.length - 1].push({x: t.x + Math.cos(a) * t.radius, y: t.y + Math.sin(a) * t.radius, size: size, angle: a});
					a += t.angleStep;
					size += t.sizeStep;
					if (j > 0) {
						tendrils[tendrils.length - 1][j - 1].angle = Math.atan2(tendrils[tendrils.length - 1][j].y - tendrils[tendrils.length - 1][j - 1].y, tendrils[tendrils.length - 1][j].x - tendrils[tendrils.length - 1][j - 1].x);
					}
				}
			}
			
			for(var i = 0; i < tendrils.length; i++) {
				var t = tendrils[i];
				ctx.beginPath();
				ctx.arc(t[0].x * sf, t[0].y * sf, Math.sin((mdAnim) / (movingAnimTime) * Math.PI * 0.5) * t[0].size / 2 * sf, t[0].angle + Math.PI * 0.5, t[0].angle + Math.PI * 1.5, false);
				ctx.fill();
				
				var oneDigit = movingAnimTime / t.length;
				
				var numActive = mdAnim / oneDigit;
				
				ctx.lineWidth = 2 * sf;
				ctx.strokeStyle = "rgb(0, 0, 0)";
				
				ctx.beginPath();
				
				//left!!!
				if (numActive < 1) {
					var fSize = Math.sin((mdAnim) / (movingAnimTime) * Math.PI * 0.5) * t[0].size / 2;
					ctx.moveTo((t[0].x + Math.cos(t[0].angle + Math.PI * -0.5) * fSize) * sf, (t[0].y + Math.sin(t[0].angle + Math.PI * -0.5) * fSize) * sf);
				} else {
					for(var j = 0; j < numActive - 1; j++) {
						var fSize = Math.sin((mdAnim - oneDigit * j) / (movingAnimTime - oneDigit * j) * Math.PI * 0.5) * t[j].size / 2;
						if (j == 0) {
							ctx.moveTo((t[j].x + Math.cos(t[j].angle + Math.PI * -0.5) * fSize) * sf, (t[j].y + Math.sin(t[j].angle + Math.PI * -0.5) * fSize) * sf);
						} else {
							ctx.lineTo((t[j].x + Math.cos(t[j].angle + Math.PI * -0.5) * fSize) * sf, (t[j].y + Math.sin(t[j].angle + Math.PI * -0.5) * fSize) * sf);
						}
					}
					
				}
				
				//middle thingy
				if (numActive < t.length && numActive > 1) {
					var prog = ((mdAnim - oneDigit * Math.floor(numActive)) / oneDigit);
					var a = Math.atan2(t[Math.floor(numActive)].y - t[Math.floor(numActive - 1)].y, t[Math.floor(numActive)].x - t[Math.floor(numActive - 1)].x);
					var d = Math.sqrt(Math.pow(t[Math.floor(numActive)].x - t[Math.floor(numActive - 1)].x, 2) + Math.pow(t[Math.floor(numActive)].y - t[Math.floor(numActive - 1)].y, 2));
					
					ctx.lineTo((t[Math.floor(numActive - 1)].x + Math.cos(a) * (d * prog)) * sf, (t[Math.floor(numActive - 1)].y + Math.sin(a) * (d * prog)) * sf);
				}
				
				if (numActive < 1) {
					var fSize = Math.sin((mdAnim) / (movingAnimTime) * Math.PI * 0.5) * t[0].size / 2;
					ctx.lineTo((t[0].x + Math.cos(t[0].angle + Math.PI * 0.5) * fSize) * sf, (t[0].y + Math.sin(t[0].angle + Math.PI * 0.5) * fSize) * sf);
				} else {
					for(var j = Math.floor(numActive - 1); j >= 0; j--) {
						var fSize = Math.sin((mdAnim - oneDigit * j) / (movingAnimTime - oneDigit * j) * Math.PI * 0.5) * t[j].size / 2;
						if (j == 0) {
							ctx.lineTo((t[j].x + Math.cos(t[j].angle + Math.PI * 0.5) * fSize) * sf, (t[j].y + Math.sin(t[j].angle + Math.PI * 0.5) * fSize) * sf);
						} else {
							ctx.lineTo((t[j].x + Math.cos(t[j].angle + Math.PI * 0.5) * fSize) * sf, (t[j].y + Math.sin(t[j].angle + Math.PI * 0.5) * fSize) * sf);
						}
					}
				}
				
				ctx.fill();
			}
		}
	}
}



var playerStats = function() {
  ctx.fillStyle = "rgb(90, 80, 130)";
  ctx.fillRect(5 * sf, 405 * sf, 145 * sf, 90 * sf);
  var p;
  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.font = (15 * sf) + "px Courier New";
  ctx.textAlign = "left";
  if (activePlayer == 1) {
    p = p1 
    ctx.fillText("Player 1 Stats: ", 10 * sf, 420 * sf);


    if (turn < 7) {
      if (accessPoint(13, 11, "main")) {
        ctx.fillText("Base Health: " + accessPoint(13, 11, "main").health, 10 * sf, 450 * sf);
      }
    } else {
      if (accessPoint(14, 12, "main")) {
        ctx.fillText("Base Health: " + accessPoint(14, 12, "main").health, 10 * sf, 450 * sf);
      }
    }
  } else {
    p = p2
    ctx.fillText("Player 2 Stats: ", 10 * sf, 415 * sf);




    if (turn < 7) {
      if (accessPoint(12, 4, "main")) {
        ctx.fillText("Base Health: " + accessPoint(12, 4, "main").health, 10 * sf, 450 * sf);
      }
    } else {
      if (accessPoint(11, 3, "main")) {
        ctx.fillText("Base Health: " + accessPoint(11, 3, "main").health, 10 * sf, 450 * sf);
      }
    }
  }
  ctx.fillText("Scrap: " + p.scrap, 10 * sf, 435 * sf);




  ctx.textAlign = "center";
  ctx.fillText("Turn: " + turn, 77.5 * sf, 480 * sf);
};

var renderShape = function(shape) {
	var s = shape;
	
	var rx = s.x;
	var ry = s.y;
	
	if (s.type == "diamond") {
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.lineWidth = s.size / 5 * sf;
		
		ctx.beginPath();
		ctx.moveTo((rx - s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry - s.size * 0.33) * sf);
		ctx.lineTo((rx + s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry + s.size * 0.33) * sf);
		ctx.lineTo((rx - s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry - s.size * 0.33) * sf);
		ctx.stroke();
		
		ctx.strokeStyle = "rgb(0, 0, 150)";
		ctx.lineWidth = s.size / 7 * sf;
		
		ctx.beginPath();
		ctx.moveTo((rx - s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry - s.size * 0.33) * sf);
		ctx.lineTo((rx + s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry + s.size * 0.33) * sf);
		ctx.lineTo((rx - s.size * 0.33) * sf, ry * sf);
		ctx.lineTo(rx * sf, (ry - s.size * 0.33) * sf);
		ctx.stroke();
	} else if (s.type == "circle") {
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.lineWidth = s.size / 5 * sf;
		
		ctx.beginPath();
		ctx.arc(rx * sf, ry * sf, s.size * 0.33 * sf, 0, Math.PI * 2, false);
		ctx.stroke();
		
		ctx.strokeStyle = "rgb(255, 20, 10)";
		ctx.lineWidth = s.size / 7 * sf;
		
		ctx.beginPath();
		ctx.arc(rx * sf, ry * sf, s.size * 0.33 * sf, 0, Math.PI * 2, false);
		ctx.stroke();
	} else if (s.type == "arrow") {
		ctx.strokeStyle = "rgb(240, 180, 0)";
		ctx.lineWidth = s.size / 6 * sf;
		
		var a = s.other.a;
		
		ctx.beginPath();
		ctx.moveTo((rx + Math.cos(a + Math.PI * 0.5) * -7.5 + Math.cos(a + Math.PI) * 4) * sf, (ry + Math.sin(a + Math.PI * 0.5) * -7.5 + Math.sin(a + Math.PI) * 4) * sf);
		ctx.lineTo((rx + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a + Math.PI) * 4) * sf, (ry + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a + Math.PI) * 4) * sf);
		ctx.lineTo((rx + Math.cos(a + Math.PI) * -4) * sf, (ry + Math.sin(a + Math.PI) * -4) * sf);
		ctx.lineTo((rx + Math.cos(a + Math.PI * 0.5) * -7.5 + Math.cos(a + Math.PI) * 4) * sf, (ry + Math.sin(a + Math.PI * 0.5) * -7.5 + Math.sin(a + Math.PI) * 4) * sf);
		ctx.lineTo((rx + Math.cos(a + Math.PI * 0.5) * 7.5 + Math.cos(a + Math.PI) * 4) * sf, (ry + Math.sin(a + Math.PI * 0.5) * 7.5 + Math.sin(a + Math.PI) * 4) * sf);
		ctx.stroke();
	} else if (s.type == "triangle") {
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.lineWidth = s.size / 5 * sf;
		
		ctx.beginPath();
		var a = Math.PI * -0.5;
		for(var i = 0; i < 5; i++) {
			if (i == 0) {
				ctx.moveTo((rx + Math.cos(a) * s.size * 0.33) * sf, (ry + Math.sin(a) * s.size * 0.33) * sf);
			} else {
				ctx.lineTo((rx + Math.cos(a) * s.size * 0.33) * sf, (ry + Math.sin(a) * s.size * 0.33) * sf);
			}
			a += Math.PI * 2 / 3;
		}
		ctx.stroke();
		
		ctx.strokeStyle = "rgb(50, 160, 30)";
		ctx.lineWidth = s.size / 7 * sf;
		
		ctx.beginPath();
		var a = Math.PI * -0.5;
		for(var i = 0; i < 5; i++) {
			if (i == 0) {
				ctx.moveTo((rx + Math.cos(a) * s.size * 0.33) * sf, (ry + Math.sin(a) * s.size * 0.33) * sf);
			} else {
				ctx.lineTo((rx + Math.cos(a) * s.size * 0.33) * sf, (ry + Math.sin(a) * s.size * 0.33) * sf);
			}
			a += Math.PI * 2 / 3;
		}
		ctx.stroke();
	}
};

var selectedType = "";
var pieceStatsTime = 0;

var pieceStats = [
	{type: "pipe", 
		stats: [{name: "health", value: 1}, {name: "inventory space", value: 1}, {name: "cost", value: 10}], hasEot: true, eotDescription: "Once per turn, this piece can move an item from the inventory of an input tile (or an item from its own inventory) into the output tile's inventory. If the pipe cannot pass the item, it will go into the pipe's inventory instead.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "pipe", variant: 1, direction: "right"}], symbols: [{x: 1.72, y: 2.72, type: "circle", size: 12, other: {"a":-1.5707963267948966}}, {x: 2.68, y: 2.68, type: "circle", size: 12, other: {"a":-1.5707963267948966}}, {x: 3.68, y: 2.68, type: "diamond", size: 12, other: {"a":-1.5707963267948966}}], description: [
			" = input", 
			" = output",
			"Sequence:",
			"Send 1 item from   to   ",
			"(from self is priority)"],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 225, y: 167, type: "diamond", size: 20},
			{x: 382.5, y: 204, type: "circle", size: 20},
			{x: 426, y: 204, type: "diamond", size: 20},]
		}
	},
	{type: "generator", 
		stats: [{name: "health", value: 2}, {name: "inventory space", value: 1}, {name: "cost", value: 30}], hasEot: true, eotDescription: "Once per turn, the generator will try to add an energy item to its inventory. Then, if auto-output is enabled, it will attempt to move the item in its inventory to an adjacent tile.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "generator", variant: 1, direction: "up"}], symbols: [{x: 3, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = output locations", 
			"Sequence:",
			"Give self 1 energy item.",
			"If auto-output, give item",
			"inside self to set output",
			"tile."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20}]
		}
	},
	{type: "chest", 
		stats: [{name: "health", value: 3}, {name: "inventory space", value: 4}, {name: "cost", value: 25}], hasEot: false, eotDescription: "Once per turn, the generator will try to add an energy item to its inventory. Then, if auto-output is enabled, it will attempt to move the item in its inventory to an adjacent tile.",
		board: {w: 3, h: 3, pieces: [{x: 2, y: 2, type: "chest", variant: 1, direction: "up"}], symbols: [], description: [], descriptionSymbols: []}
	}, {type: "harvester", 
		stats: [{name: "health", value: 3}, {name: "inventory space", value: 3}, {name: "cost", value: 40}], hasEot: true, eotDescription: "Once per turn, store all energy. Then, if this is facing a harvestable resource, consume 1 stored energy to harvest 1 resource. Finally, if auto-output is enabled, output 1 item from self to set output tile.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "harvester", variant: 1, direction: "up"}], symbols: [{x: 2.75, y: 1.78, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.2, y: 2.22, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = resource tile",
			" = output locations", 
			"Sequence:",
			"Store all energy.",
			"If resource tile, harvest",
			"1 resource from tile",
			"using 1 stored energy.",
			"If auto-out, give 1 item",
			"inside self to set output",
			"tile."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "diamond", size: 20},
			{x: 225, y: 168, type: "circle", size: 20}]
		}
	}, {type: "chipper", 
		stats: [{name: "health", value: 2}, {name: "inventory space", value: 2}, {name: "cost", value: 25}], hasEot: true, eotDescription: "Once per turn, store all energy.", hasAction: true, actionDescription: "If at least 1 stored energy, fire a 1 damage non-piercing beam hitting pieces up to 4 tiles away.",
		board: {w: 3, h: 7, pieces: [{x: 2, y: 6, type: "chipper", variant: 1, direction: "up"}], symbols: [{x: 2, y: 5, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = range",
			"Sequence:",
			"Store all energy.",
			"Action: ",
			"if at least 1 stored energy,",
			"use it to hit closest piece in",
			"range for 1 damage."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20}]
		}
	}, {type: "drill s", 
		stats: [{name: "health", value: 3}, {name: "inventory space", value: 3}, {name: "cost", value: 50}], hasEot: true, eotDescription: "Once per turn, store all energy. Then, use 1 stored energy to mine a resource from the ground (either stone or gold).",
		board: {w: 4, h: 3, pieces: [{x: 2, y: 2, type: "drill s head", variant: 1, direction: "left"}, {x: 3, y: 2, type: "drill s body", variant: 1, direction: "left"}], symbols: [], description: [
			"Sequence:",
			"Store all energy.",
			"Spend 1 stored energy to",
			"mine 1 item from ground."],
			descriptionSymbols: []
		}
	}, {type: "smelter", 
		stats: [{name: "health", value: 5}, {name: "inventory space", value: "2-6"}, {name: "cost", value: 60}], hasEot: true, eotDescription: "Once per turn, pull all items from input tiles to info tile. Attempt all recipes: 1 gold -> 1 alloy, 1 wood -> 1 charcoal, 2 sand -> 1 glass. Give first 2 successful recipes to smokestack tile, leave the rest inside of info tile.",
		board: {w: 4, h: 4, pieces: [{x: 2, y: 2, type: "smelter output", variant: 1, direction: "down"}, {x: 3, y: 2, type: "smelter input", variant: 1, direction: "left"}, {x: 3, y: 3, type: "smelter info", variant: 1, direction: "up"}, {x: 2, y: 3, type: "smelter input", variant: 1, direction: "right"}], symbols: [{x: 3, y: 3, type: "triangle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = input tile",
			" = info tile",
			" = smokestack tile",
			"Sequence:",
			"Move all items from    to",
			"    . Attempt recipes in ",
			"order: 1 gold -> 1 alloy, 1",
			"wood -> 1 charcoal, 2 sand ",
			"-> 1 glass. First 2",
			"successful recipes moved to",
			"    ."],
			descriptionSymbols: [
			{x: 200, y: 150, type: "circle", size: 20},
			{x: 200, y: 168, type: "triangle", size: 20},
			{x: 200, y: 186, type: "diamond", size: 20},
			{x: 387, y: 223, type: "circle", size: 20},
			{x: 227, y: 240, type: "triangle", size: 20},
			{x: 200, y: 150, type: "circle", size: 20},
			{x: 228, y: 330, type: "diamond", size: 20},]
		}
	}, {type: "jumper", 
		stats: [{name: "health", value: 1}, {name: "inventory space", value: "1"}, {name: "cost", value: 15}], hasEot: true, eotDescription: "Give the piece 2 tiles in front of me the item inside my inventory. This can be done an unlimited number of times per turn.",
		board: {w: 3, h: 5, pieces: [{x: 2, y: 4, type: "jumper", variant: 1, direction: "up"}], symbols: [{x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = output tile",
			"Sequence (unlimited):",
			"Give    item from inventory."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20},
			{x: 235, y: 185, type: "circle", size: 20},]
		}
	}, {type: "woodcutter", 
		stats: [{name: "health", value: 4}, {name: "inventory space", value: "4"}, {name: "cost", value: 48}], hasEot: true, eotDescription: "Body: Once per turn, store all energy. Saw: Use 1 stored energy to do 2 damage to the tile in front of this. If there is wood in my inventory, gain another. This can be done an unlimited number of times per turn.",
		board: {w: 3, h: 5, pieces: [{x: 2, y: 4, type: "woodcutter body", variant: 1, direction: "up"}, {x: 2, y: 3, type: "woodcutter saw", variant: 1, direction: "up"}], symbols: [{x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 4, type: "triangle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = range",
			" = saw",
			" = body",
			"Sequence (   ): ",
			"Store all energy.",
			"Sequence (   ) (unlimited): ",
			"Use 1 stored energy. Hit",
			"    for 2 damage. If wood",
			"in inventory, gain 1 wood."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20},
			{x: 175, y: 168, type: "diamond", size: 20},
			{x: 175, y: 186, type: "triangle", size: 20},
			{x: 282, y: 205, type: "triangle", size: 20},
			{x: 281, y: 240, type: "diamond", size: 20},
			{x: 202, y: 275, type: "circle", size: 20}]
		}
	}, {type: "mosquito", 
		stats: [{name: "health", value: 1}, {name: "inventory space", value: "2"}, {name: "cost", value: 12}], hasEot: true, eotDescription: "Once per turn, use 1 energy to arm self. If auto-out is enabled, give an item in inventory to set output piece", hasAction: true, actionDescription: "If armed, shoot self in the direction this is facing, hitting the first target for 1 damage, or 2 damage if this was not placed the turn it was fired.",
		board: {w: 3, h: 5, pieces: [{x: 2, y: 4, type: "mosquito", variant: 1, direction: "up"}], symbols: [{x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 1, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = range (infinite)",
			"Sequence: ",
			"Use 1 energy to arm self.",
			"If auto-out, give item in",
			"self to set piece.",
			"Action: ",
			"If armed, fire self, hitting",
			"closest target. Does 2",
			"damage if not fired same turn",
			"this is placed. Otherwise, ",
			"does 1 damage."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20}]
		}
	}, {type: "alpha ray", 
		stats: [{name: "health", value: 2}, {name: "inventory space", value: "2"}, {name: "cost", value: 35}], hasEot: true, eotDescription: "Once per turn, store all energy.", hasAction: true, actionDescription: "Use 2 stored energy to fire a 2 damage beam hitting the closest tile in front of this. The beam will not hit the tile one space in front of this.",
		board: {w: 3, h: 5, pieces: [{x: 2, y: 4, type: "alpha ray", variant: 1, direction: "up"}], symbols: [{x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 1, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = range (infinite)",
			"Sequence: ",
			"Store all energy.",
			"Action: ",
			"Use 2 stored energy to fire",
			"a 2 damage beam hitting the",
			"first piece in range."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20}]
		}
	}, {type: "piercer", 
		stats: [{name: "health", value: 2}, {name: "inventory space", value: "2"}, {name: "cost", value: 40}], hasEot: true, eotDescription: "Once per turn, store all energy.", hasAction: true, actionDescription: "Use 2 stored energy to fire a 1 damage beam hitting all pieces up to 6 tiles in front of this.",
		board: {w: 3, h: 8, pieces: [{x: 2, y: 8, type: "piercer", variant: 1, direction: "up"}], symbols: [{x: 2, y: 7, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 6, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 5, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = range",
			"Sequence: ",
			"Store all energy.",
			"Action: ",
			"Use 2 stored energy to fire",
			"a 1 damage beam hitting all",
			"pieces in range."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20}]
		}
	}, {type: "passive healer", 
		stats: [{name: "health", value: 2}, {name: "cost", value: 60}], hasEot: true, eotDescription: "Increase this piece's count by 1 (starts at 1).", hasAction: true, actionDescription: "If count is 2 or more, set count to 0. Heal all adjacent and diagonal pieces by 1.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "passive healer", variant: 1, direction: "up"}], symbols: [{x: 2, y: 2, type: "diamond", size: 16, other: {"a":0}}, {x: 3, y: 2, type: "diamond", size: 16, other: {"a":0}}, {x: 4, y: 2, type: "diamond", size: 16, other: {"a":0}}, {x: 4, y: 3, type: "diamond", size: 16, other: {"a":0}}, {x: 4, y: 4, type: "diamond", size: 16, other: {"a":0}}, {x: 3, y: 4, type: "diamond", size: 16, other: {"a":0}}, {x: 2, y: 4, type: "diamond", size: 16, other: {"a":0}}, {x: 2, y: 3, type: "diamond", size: 16, other: {"a":0}}], description: [
			" = heal targets.",
			"Count starts at 1.",
			"Sequence: ",
			"Increase count by 1.",
			"Action: ",
			"If count is 2 or more, ",
			"count = 0. Heal all    ",
			"by 1."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "diamond", size: 20},
			{x: 412, y: 258, type: "diamond", size: 20}]
		}
	}, {type: "alloy healer", 
		stats: [{name: "health", value: 1}, {name: "inventory space", value: "2"}, {name: "cost", value: 18}], hasEot: true, eotDescription: "If auto-output is enabled, give item in inventory to set output tile. If the item given was an alloy, heal all adjacent tiles by 1.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "alloy healer", variant: 1, direction: "up"}], symbols: [{x: 3, y: 2, type: "diamond", size: 16, other: {"a":0}}, {x: 4, y: 3, type: "diamond", size: 16, other: {"a":0}}, {x: 3, y: 4, type: "diamond", size: 16, other: {"a":0}}, {x: 2, y: 3, type: "diamond", size: 16, other: {"a":0}}], description: [
			" = heal targets.",
			"Sequence: ",
			"Auto-out item inside (if",
			"enabled). If item",
			"outputted was alloy, heal",
			"all    by 1."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "diamond", size: 20},
			{x: 276, y: 239, type: "diamond", size: 20}]
		}
	}, {type: "polluter", 
		stats: [{name: "health", value: 4}, {name: "inventory space", value: "4, 4"}, {name: "cost", value: 40}], hasEot: true, eotDescription: "Input: If at least 2 wood inside this, consume it to give smokestack 4 energy. Otherwise, if at least 1 charcoal inside this, consume it to give smokestack 3 energy. Smokestack: Route items inside my inventory to adjacent & diagonal pieces. Can do this multiple times per turn, but 4 total movements max.",
		board: {w: 5, h: 6, pieces: [{x: 3, y: 4, type: "polluter input", variant: 1, direction: "up"}, {x: 3, y: 3, type: "polluter stack", variant: 1, direction: "down"}], symbols: [{x: 2, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 3, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 4, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 4, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 3, type: "triangle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2.8, y: 3.78, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.2, y: 4.22, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = Input",
			" = Smokestack",
			" = Routing targets",
			"Sequence (   ): ",
			"Use 2 wood to fill    ",
			"inventory with energy, or",
			"use 1 charcoal to give    ",
			"    3 energy.",
			"Sequence (   ): ",
			"If routing configured, do",
			"routing (   ->   )(4 max ",
			"/ turn)"],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 225, y: 168, type: "triangle", size: 20},
			{x: 225, y: 186, type: "diamond", size: 20},
			{x: 331, y: 204, type: "circle", size: 20},
			{x: 402, y: 222, type: "triangle", size: 20},
			{x: 251, y: 277, type: "triangle", size: 20},
			{x: 331, y: 295, type: "triangle", size: 20},
			{x: 323, y: 330, type: "triangle", size: 20},
			{x: 366, y: 330, type: "diamond", size: 20}]
		}
	}, {type: "firing array bp", 
		stats: [{name: "health", value: 2}, {name: "inventory space", value: "4"}, {name: "cost", value: 30}], hasAction: true, actionDescription: "If exactly 4 stone inside inventory, look at the closest 5 tiles in the row / column perpendicular to this. Create turrets in each empty space with 2 stored energy each, consuming 1 rock per turret. If >4 turrets are created, just consume all rocks. Confused? Me too bud. Just look at the visual guide. ",
		board: {w: 5, h: 4, pieces: [{x: 3, y: 3, type: "firing array bp", variant: 1, direction: "up"}], symbols: [{x: 2, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 1, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 5, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = Alpha rays",
			" = Chippers",
			"Action: ",
			"If 4 stone in inventory,",
			"Create alpha rays in ",
			"empty    tiles and make",
			"chippers in empty    ",
			"tiles. Each gets 2 stored",
			"energy. Uses 1 stone per",
			"piece created (> 4 = use",
			"all stone). Can be",
			"activated multiple times",
			"per turn."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 225, y: 168, type: "diamond", size: 20},
			{x: 294, y: 240, type: "circle", size: 20},
			{x: 396, y: 259, type: "diamond", size: 20}]
		}
	}, {type: "artillery", 
		stats: [{name: "health", value: 6}, {name: "inventory space", value: "4"}, {name: "cost", value: 150}], basicInfo: ["Starts with 1 alloy."], hasAction: true, actionDescription: "For each target (configured in scan menu under targeting), consume 1 alloy to fire a 2 damage shell at the target that hits all adjacent tiles for 1 damage. Shells cannot damage bases by > 1.",
		board: {w: 5, h: 4, pieces: [{x: 1, y: 3, type: "artillery", variant: 1, direction: "up"}], symbols: [{x: 4, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 5, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 1, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3, y: 2, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 3, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = Target",
			" = Secondary targets.",
			"Starts with 1 alloy.",
			"Action: ",
			"For each    , consume",
			"1 alloy to shoot a shell",
			"at    . Deals 2 damage to",
			"    and 1 damage to    .",
			"tiles. (can only damage",
			"bases by dmg 1 per shell)"],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 225, y: 168, type: "diamond", size: 20},
			{x: 318, y: 223, type: "circle", size: 20},
			{x: 266, y: 259, type: "circle", size: 20},
			{x: 252, y: 277, type: "circle", size: 20},
			{x: 412, y: 277, type: "diamond", size: 20}]
		}
	}, {type: "cannon", 
		stats: [{name: "health", value: 3}, {name: "inventory space", value: "3"}, {name: "cost", value: 45}], hasAction: true, actionDescription: "If mode = stone (configure in scan menu), use 1 stone to fire a 2 damage cannonball diagonally hitting the first target in front of this. If mode = gold, do the same using a gold item to fire a 3 damage cannonball.",
		board: {w: 5, h: 5, pieces: [{x: 4, y: 4, type: "cannon", variant: 1, direction: "up"}], symbols: [{x: 3, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 1, y: 1, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = Range (infinite)",
			"Action: ",
			"If on stone mode, use 1",
			"stone. If on gold mode, ",
			"use 1 gold. Hit the first",
			"piece in range for 2",
			"damage (stone), or 3 ",
			"damage (gold)."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20}]
		}
	}, {type: "devastator", 
		stats: [{name: "health", value: 4}, {name: "inventory space", value: "5"}, {name: "cost", value: 70}], hasEot: true, eotDescription: "Store all energy.", hasAction: true, actionDescription: "Spend 5 stored energy to fire a 3 damage piercing beam up to 8 tiles in front of this.",
		board: {w: 3, h: 7, pieces: [{x: 2, y: 6, type: "devastator", variant: 1, direction: "up"}], symbols: [{x: 2, y: 5, type: "circle", size: 16, other: {"a":0}}, {x: 2, y: 4, type: "circle", size: 16, other: {"a":0}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":0}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":0}}, {x: 2, y: 1, type: "circle", size: 16, other: {"a":0}}], description: [
			" = Range (8 total)",
			"Sequence: ",
			"store all energy.",
			"Action: ",
			"Spend 5 stored energy to fire",
			" a 3 damage beam hitting all",
			"    tiles."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20},
			{x: 200, y: 257, type: "circle", size: 20}]
		}
	}, {type: "drill m", 
		stats: [{name: "health", value: "1, 3"}, {name: "inventory space", value: "2, 3"}, {name: "cost", value: 90}], hasEot: true, eotDescription: "Store all energy inside battery components. If at least 2 stored energy, mine resources from the ground depending on the current mode (either 1 gold & 1 stone, 3 stone, or 1 alloy).",
		board: {w: 4, h: 4, pieces: [{x: 2, y: 3, type: "drill m body", variant: 1, direction: "up"}, {x: 2, y: 2, type: "drill m battery", variant: 1, direction: "down"}, {x: 3, y: 3, type: "drill m battery", variant: 1, direction: "left"}], symbols: [{x: 2, y: 3, type: "diamond", size: 16, other: {"a":0}}, {x: 3, y: 3, type: "triangle", size: 16, other: {"a":0}}, {x: 2, y: 2, type: "triangle", size: 16, other: {"a":0}}], description: [
			" = Body",
			" = Batteries",
			"Sequence: ",
			"Store all energy inside    .",
			"Spend 2 stored energy to ",
			"mine resources from the",
			"ground depending on mode:",
			" - 1 gold & 1 stone,",
			" - 3 stone",
			"or 1 alloy."],
			descriptionSymbols: [
			{x: 200, y: 150, type: "diamond", size: 20},
			{x: 200, y: 168, type: "triangle", size: 20},
			{x: 419, y: 205, type: "triangle", size: 20}]
		}
	}, {type: "appraiser", 
		stats: [{name: "health", value: "2"}, {name: "inventory space", value: "1"}, {name: "cost", value: 35}], hasEot: true, eotDescription: "If there is an item inside of this, gain scrap depending on its value (energy: 0, sand: 8, wood: 10, stone: 12, charcoal: 14, gold: 17, glass: 20, alloy: 25).",
		board: {w: 3, h: 3, pieces: [{x: 2, y: 2, type: "appraiser", variant: 1, direction: "up"}], symbols: [], description: [
			"Sequence: ",
			"Gain scrap depending on the ",
			"item inside this:",
			"energy: 0,",
			"sand: 8.",
			"wood: 10,",
			"stone: 12,",
			"charcoal: 14.",
			"gold: 17,",
			"glass: 20.",
			"alloy: 25."],
			descriptionSymbols: []
		}
	}, {type: "perfect", 
		stats: [{name: "health", value: "3"}, {name: "inventory space", value: "6"}, {name: "cost", value: 65}], hasEot: true, eotDescription: "Route items. Can route up to 6 items per turn. Look at visual guide for routing locations, it would be too hard to describe them.",
		board: {w: 5, h: 3, pieces: [{x: 3, y: 2, type: "perfect main", variant: 1, direction: "up"}], symbols: [{x: 2.8, y: 1.8, type: "circle", size: 16, other: {"a":0}}, {x: 2.8, y: 2.8, type: "circle", size: 16, other: {"a":0}}, {x: 2.8, y: 0.8, type: "circle", size: 16, other: {"a":0}}, {x: 4.8, y: 1.8, type: "circle", size: 16, other: {"a":0}}, {x: 0.76, y: 1.8, type: "circle", size: 16, other: {"a":0}}, {x: 1.16, y: 2.2, type: "triangle", size: 16, other: {"a":0}}, {x: 3.16, y: 2.2, type: "triangle", size: 16, other: {"a":0}}, {x: 3.16, y: 1.24, type: "triangle", size: 16, other: {"a":0}}, {x: 3.16, y: 3.2, type: "triangle", size: 16, other: {"a":0}}, {x: 5.16, y: 2.2, type: "triangle", size: 16, other: {"a":0}}, {x: 5.16, y: 1.24, type: "triangle", size: 16, other: {"a":0}}, {x: 5.16, y: 3.2, type: "triangle", size: 16, other: {"a":0}}, {x: 1.16, y: 3.2, type: "triangle", size: 16, other: {"a":0}}, {x: 1.16, y: 1.24, type: "triangle", size: 16, other: {"a":0}}], description: [
			" = routing inputs",
			" = routing outputs",
			"Sequence: ",
			"Route items. Can route",
			"up to 6 items per turn",
			"(from    to    )."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 225, y: 168, type: "triangle", size: 20},
			{x: 294, y: 240, type: "circle", size: 20},
			{x: 345, y: 241, type: "triangle", size: 20},]
		}
	}, {type: "jailbreak", 
		stats: [{name: "health", value: "4,3,2"}, {name: "inventory space", value: "2,3"}, {name: "cost", value: 90}],
		hasEot: true, eotDescription: "Only 2 sequence / activate abilities can be triggered per turn, and they must be on different components. Starts with only 1 trigger on the turn it is placed. Body: Route items. Can route up to 3 items per turn. View visual guide for locations. Generator: Give self 2 energy. Then, route items. View visual guide.",
		hasAction: true, actionDescription: "Focus: If there are 2 or more pieces in front of this, hit the first one for 1 damage and the second one for 2 damage, and take 1 damage. If there is exactly 1 piece in front of this, deal 2 damage to it.",
		board: {w: 4, h: 6, pieces: [{x: 3, y: 4, type: "jailbreak focus", variant: 1, direction: "up"}, {x: 3, y: 5, type: "jailbreak body", variant: 1, direction: "up"}, {x: 2, y: 5, type: "jailbreak generator", variant: 1, direction: "up"}], symbols: [{x: 3.78, y: 4.78, type: "diamond", size: 16, other: {"a":0}}, {x: 2.78, y: 4.78, type: "diamond", size: 16, other: {"a":0}}, {x: 1.78, y: 4.78, type: "diamond", size: 16, other: {"a":0}}, {x: 1.78, y: 5.78, type: "diamond", size: 16, other: {"a":0}}, {x: 2.78, y: 5.78, type: "diamond", size: 16, other: {"a":0}}, {x: 3.78, y: 5.78, type: "diamond", size: 16, other: {"a":0}}, {x: 2.14, y: 6.22, type: "triangle", size: 16, other: {"a":0}}, {x: 2.18, y: 5.22, type: "triangle", size: 16, other: {"a":0}}, {x: 2.18, y: 4.18, type: "triangle", size: 16, other: {"a":0}}, {x: 1.14, y: 4.18, type: "triangle", size: 16, other: {"a":0}}, {x: 1.14, y: 5.22, type: "triangle", size: 16, other: {"a":0}}, {x: 1.14, y: 6.22, type: "triangle", size: 16, other: {"a":0}}, {x: 3, y: 3, type: "circle", size: 16, other: {"a":0}}, {x: 3, y: 2, type: "circle", size: 16, other: {"a":0}}, {x: 3, y: 1, type: "circle", size: 16, other: {"a":0}}], description: [
			" = routing inputs",
			" = routing outputs",
			"Sequence: ",
			"Route items. Can route",
			"up to 6 items per turn",
			"(from    to    )."],
			descriptionSymbols: [
			{x: 200, y: 150, type: "circle", size: 20},
			{x: 200, y: 168, type: "triangle", size: 20},
			{x: 294, y: 240, type: "circle", size: 20},
			{x: 345, y: 241, type: "triangle", size: 20},]
		}
	}, {type: "director", 
		stats: [{name: "health", value: "2"}, {name: "inventory space", value: "2"}, {name: "cost", value: 24}],
		hasEot: true, eotDescription: "Route items. Can route up to 2 items per turn. See visual guide for routing locations.",
		board: {w: 5, h: 3, pieces: [{x: 3, y: 2, type: "director", variant: 1, direction: "right"}], symbols: [{x: 2.8, y: 1.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2.76, y: 0.76, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.8, y: 0.76, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.8, y: 1.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4.8, y: 1.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.8, y: 2.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 1.8, y: 2.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 0.8, y: 1.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 1.8, y: 0.76, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 1.8, y: 1.76, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2.8, y: 2.8, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = routing inputs/outputs",
			"Sequence: ",
			"Route items. Can route",
			"up to 2 items per turn",
			"(between    tiles)."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "circle", size: 20},
			{x: 319, y: 222, type: "circle", size: 20}]
		}
	}, {type: "pillar", 
		stats: [{name: "health", value: "4"}, {name: "cost", value: 65}],
		basicInfo: ["Moves pieces in its vicinity. Can", "move your pieces infinitely. Cannot", "move bases or pillars. Can move", "one resource or one opponent's piece", "per turn. To use, click on this", "piece, then drag any piece in range", "to any other location in range."],
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "pillar", variant: 1, direction: "up"}], symbols: [{x: 2, y: 1, type: "triangle", size: 20, other: {"a":0}}, {x: 2, y: 2, type: "triangle", size: 20, other: {"a":0}}, {x: 3, y: 2, type: "triangle", size: 20, other: {"a":0}}, {x: 3, y: 1, type: "triangle", size: 20, other: {"a":0}}, {x: 4, y: 1, type: "triangle", size: 20, other: {"a":0}}, {x: 4, y: 2, type: "triangle", size: 20, other: {"a":0}}, {x: 4, y: 3, type: "triangle", size: 20, other: {"a":0}}, {x: 5, y: 3, type: "triangle", size: 20, other: {"a":0}}, {x: 5, y: 2, type: "triangle", size: 20, other: {"a":0}}, {x: 5, y: 4, type: "triangle", size: 20, other: {"a":0}}, {x: 4, y: 4, type: "triangle", size: 20, other: {"a":0}}, {x: 4, y: 5, type: "triangle", size: 20, other: {"a":0}}, {x: 3, y: 5, type: "triangle", size: 20, other: {"a":0}}, {x: 3, y: 4, type: "triangle", size: 20, other: {"a":0}}, {x: 2, y: 4, type: "triangle", size: 20, other: {"a":0}}, {x: 2, y: 5, type: "triangle", size: 20, other: {"a":0}}, {x: 2, y: 3, type: "triangle", size: 20, other: {"a":0}}, {x: 1, y: 3, type: "triangle", size: 20, other: {"a":0}}, {x: 1, y: 4, type: "triangle", size: 20, other: {"a":0}}, {x: 1, y: 2, type: "triangle", size: 20, other: {"a":0}}], description: [
			" = range",
			"Click on this piece, then",
			"hold down on a piece in",
			"range. You can now drag",
			"it anywhere in range.",
			"You cannot move bases,",
			"or other pillars, and",
			"you can only move one",
			"resource or opponent's",
			"piece per turn."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "triangle", size: 20}]
		}
	}, {type: "sand gatherer", 
		stats: [{name: "health", value: "2"}, {name: "inventory space", value: "2"}, {name: "cost", value: 25}],
		basicInfo: ["Cannot be repackaged."],
		hasEot: true, eotDescription: "Mine 1 sand from the ground (each tile has 3 sand). Then, if auto-output is enabled, output whatever is inside of this to an adjacent tile (configured in scan menu).",
		board: {w: 3, h: 3, pieces: [{x: 2, y: 2, type: "sand gatherer", variant: 1, direction: "up"}], symbols: [{x: 2, y: 1, type: "circle", size: 16, other: {"a":0}}, {x: 3, y: 2, type: "circle", size: 16, other: {"a":0}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":0}}, {x: 1, y: 2, type: "circle", size: 16, other: {"a":0}}], description: [
			" = auto-output locations",
			"Mines 1 sand from ground (each",
			"tile has 3 sand). Then, if",
			"auto-output is enabled, output",
			"the first item inside of this",
			"to the output location",
			"(configured in scan menu)."],
			descriptionSymbols: [
			{x: 175, y: 150, type: "circle", size: 20}]
		}
	}, {type: "force converter", 
		stats: [{name: "health", value: "1"}, {name: "inventory space", value: "4"}, {name: "cost", value: 42}],
		basicInfo: ["Whenever this piece or a piece it", "protects is hit, convert the damage into", "energy. If this piece's inventory is", "full and it is hit, it will explode,", "dealing 4 damage to all surrounding", "pieces. Cannot protect bases."],
		hasEot: true, eotDescription: "Store up to 2 energy.",
		hasAction: true, actionDescription: "If damage absorbtion is enabled, use 2 stored energy to disable this ability. If it is already disabled, re-enable it for free.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "force converter", variant: 1, direction: "up"}], symbols: [{x: 2.8, y: 1.8, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 2.8, y: 3.8, type: "diamond", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.24, y: 2.24, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 3.24, y: 4.24, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 4, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 2, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 3, type: "circle", size: 16, other: {"a":-1.5707963267948966}}, {x: 2, y: 4, type: "circle", size: 16, other: {"a":-1.5707963267948966}}], description: [
			" = protected tiles",
			" = explosion targets",
			"If this or    pieces are ",
			"hit, convert damage taken ",
			"into energy items. If ",
			"this or protected piece ",
			"is hit and inventory is ",
			"full, explode (die and ",
			"deal 4 damage to all",
			"    pieces."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "diamond", size: 20},
			{x: 225, y: 168, type: "circle", size: 20},
			{x: 336, y: 187, type: "diamond", size: 20},
			{x: 251, y: 313, type: "circle", size: 20}]
		}
	}, {type: "refractor", 
		stats: [{name: "health", value: "1"}, {name: "inventory space", value: "2"}, {name: "cost", value: 40}],
		basicInfo: ["Immune to piercing weapons."],
		hasEot: true, eotDescription: "If there is at least 1 glass item inside of this, give all cardinally adjacent tiles 1 energy.",
		board: {w: 5, h: 5, pieces: [{x: 3, y: 3, type: "refractor", variant: 1, direction: "up"}], symbols: [{x: 3, y: 2, type: "diamond", size: 16, other: {"a":0}}, {x: 4, y: 3, type: "diamond", size: 16, other: {"a":0}}, {x: 3, y: 4, type: "diamond", size: 16, other: {"a":0}}, {x: 2, y: 3, type: "diamond", size: 16, other: {"a":0}}], description: [
			" = output locations",
			"Sequence: ",
			"If this has at least 1 ",
			"glass, give all    ",
			"pieces 1 energy item."],
			descriptionSymbols: [
			{x: 225, y: 150, type: "diamond", size: 20},
			{x: 378, y: 204, type: "diamond", size: 20}]
		}
	}];
	
var pieceStatsMode = "text";

var pieceStatsBoard = 0;
var lastPieceStatsBoard = 0;

var textDictionary = [{name: "inventory", text: "Pieces with inventories can store items."},
	{name: "alloy", text: "An expensive item. Created by the smelter and drill m. Sells for 50 scrap, and is worth 25 scrap in an appraiser."},
	{name: "energy", text: "An item used to power machines and weapons, mainly created by generators. Is worth 0 scrap."},
	{name: "stone", text: "Mined from rocks or from the ground by drills. Sells for 20 scrap, and is worth 12 scrap in an appraiser."},
	{name: "wood", text: "Harvested from trees, or made by a woodcutter. Sells for 24 scrap, and is worth 10 scrap in an appraiser."},
	{name: "gold", text: "Mined from gold rocks or from the ground by drills. Can be smelted into alloys in the smelter. Sells for 34 scrap, and is worth 17 scrap in an appraiser."},
	{name: "sand", text: "Obtained by sand gatherers. Sells for 12 scrap, and is worth 8 scrap in an appraiser. 2 sand can be used to make glass in the smelter."},
	{name: "glass", text: "Obtained by combining 2 glass in the smelter. Sells for 40 scrap, and is worth 20 scrap in an appraiser. Acts as 1 energy that doesn't get consumed inside of pieces. Reduces damage from piercing weapons by 1 for the piece this is inside of, and stops all piercing beams."},
	{name: "charcoal", text: "Obtained from smelting 1 wood in a smelter. Sells for 28 scrap, and is worth 14 scrap in an appraiser. Can be used in a polluter to generate 3 energy."},
	{name: "auto-output",  text: "Pieces with this function can automatically move 1 item from their inventory into the inventory of an adjacent tile as part of their sequencing. Configured in the scan menu."},
	{name: "damage",  text: "Hurts targets. Damaged or healed targets cannot be repackaged. (repackage units in the delete menu)."},
	{name: "route",  text: "Moves items around in its vicinity. Configured in the scan menu."},
	{name: "routing",  text: "Moves items around in its vicinity. Configured in the scan menu."},
	{name: "targeting", text: "Decides where a piece will fire. Configured in the scan menu."}];

var showPieceStats = function() {
	pieceStatsTime ++;
	var isTarget = false;
	var ga = pieceStatsTime / 10;
	if (ga > 1) {
		ga = 1;
	}
	
	if (target && (mode == "scan" || mode == "rotating" || mode == "deleting")) {
		selectedType = target.type;
		isTarget = true;
	}
	if (selectedType) {
		var offset = 50;
		var p = 0;
		for(var i = 0; i < pieceStats.length; i++) {
			if (pieceStats[i].type == selectedType) {
				p = pieceStats[i];
				break;
			}
		}
		// , " + ga + "
		
		ctx.fillStyle = "rgba(120, 200, 230, " + ga + ")";
		ctx.fillRect(50 * sf, 50 * sf, 400 * sf, 340 * sf);
		
		ctx.fillStyle = "rgb(255,  0, 0)";
		ctx.fillRect(430 * sf, 55 * sf, 15 * sf, 15 * sf);
		
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.lineWidth = 1.5 * sf;
		ctx.beginPath();
		ctx.moveTo(433 * sf, 58 * sf);
		ctx.lineTo(442 * sf, 67 * sf);
		ctx.moveTo(433 * sf, 67 * sf);
		ctx.lineTo(442 * sf, 58 * sf);
		ctx.stroke();
		
		ctx.lineWidth = 1 * sf;
		if (mouseInside(430 * sf, 55 * sf, 15 * sf, 15 * sf)) {
			ctx.lineWidth = 2 * sf;
			if (md) {
				md = false;
				directions.ctrl = false;
			}
		}
		
		ctx.strokeRect(430 * sf, 55 * sf, 15 * sf, 15 * sf);
		
		
		offset += 16;
		
		ctx.fillStyle = "rgba(0, 0, 0, " + ga + ")";
		ctx.font = (18 * sf) + "px Courier New";
		ctx.textAlign = "left";
		ctx.fillText(selectedType, 60 * sf, offset * sf);
		
		offset += 24;
		
		if (p) {
			var textSelected = false;
			var currentTextSelected = "";
			ctx.fillStyle = "rgba(90, 150, 158, " + ga + ")";
			ctx.fillRect(60 * sf, 75 * sf, 380 * sf, (6 + Math.ceil(p.stats.length / 2) * 20) * sf);
			
			for(var i = 0; i < p.stats.length; i++) {
				ctx.fillStyle = "rgba(0, 0, 0, " + ga + ")";
				ctx.font = (15 * sf) + "px Courier New";
				ctx.textAlign = "left";
				if (i % 2 == 0) {
					var x = 70;
				} else {
					var x = 260;
				}
				ctx.fillText(p.stats[i].name + ": " + p.stats[i].value, x * sf, offset * sf);
				if (i % 2 == 1) {
					offset += 20;
				}
			}
			offset += 17;
			
			ctx.fillStyle = "rgb(200, 230, 255)";
			ctx.fillRect(65 * sf, offset * sf, 60 * sf, 30 * sf);
			
			//letter T
			
			var points = [{x: -12, y: -12}, {x: 12, y: -12}, {x: 12, y: -8}, {x: 8, y: -9}, {x: 4, y: -9}, {x: 2, y: -7}, {x: 2, y: 9}, {x: 5, y: 12}, {x: -5, y: 12}, {x: -2, y: 9}, {x: -2, y: -7}, {x: -4, y: -9}, {x: -8, y: -9}, {x: -12, y: -8}];
			
			var xo = 80;
			var yo = offset + 15;
			
			ctx.fillStyle = "rgb(0, 0, 80)";
			ctx.beginPath();
			for(var i = 0; i < points.length; i++) {
				if (i == 0) {
					ctx.moveTo((xo + points[i].x) * sf, (yo + points[i].y) * sf);
				} else {
					ctx.lineTo((xo + points[i].x) * sf, (yo + points[i].y) * sf);
				}
			}
			ctx.fill();
			
			//shape
			
			xo = 110;
			
			ctx.strokeStyle = "rgb(0, 0, 80)";
			ctx.lineWidth = 3 * sf;
			ctx.beginPath();
			ctx.moveTo((xo - 9) * sf, yo * sf);
			ctx.lineTo(xo * sf, (yo - 9) * sf);
			ctx.lineTo((xo + 9) * sf, yo * sf);
			ctx.lineTo(xo * sf, (yo + 9) * sf);
			ctx.lineTo((xo - 9) * sf, yo * sf);
			ctx.lineTo(xo * sf, (yo - 9) * sf);
			ctx.stroke();
			
			//outlines
			
			ctx.lineWidth = 1.4 * sf;
			ctx.strokeRect(65 * sf, offset * sf, 60 * sf, 30 * sf);
			
			ctx.lineWidth = 2.8 * sf;
			if (pieceStatsMode == "text") {
				ctx.strokeRect(65 * sf, offset * sf, 30 * sf, 30 * sf);
				if (mouseInside(95 * sf, offset * sf, 30 * sf, 30 * sf) && md) {
					pieceStatsMode = "symbols";
				}
			} else {
				ctx.strokeRect(95 * sf, offset * sf, 30 * sf, 30 * sf);
				if (mouseInside(65 * sf, offset * sf, 30 * sf, 30 * sf) && md) {
					pieceStatsMode = "text";
				}
			}
			
			
			offset += 27;
		
			if (pieceStatsMode == "text") {
				if (p.basicInfo) {
					offset += 10;
					ctx.fillStyle = "rgb(30, 30, 30)";
					ctx.font = (16 * sf) + "px Courier New";
					ctx.textAlign = "left";
					for(var i = 0; i < p.basicInfo.length; i++) {
						ctx.fillText(p.basicInfo[i], 65 * sf, (offset + 10) * sf);
						offset += 18;
					}
				}
				if (p.hasEot) {
					ctx.fillStyle = "rgba(0, 90, 0, " + ga + ")";
					ctx.font = (18 * sf) + "px Courier New";
					ctx.textAlign = "left";
					offset += 20;
					
					ctx.fillText("Sequence ability: ", 60 * sf, offset * sf);
					
					offset += 20;
				
					var words = (p.eotDescription + ' ').split(" ");
					var index = 0;
					var text = [[]];
					
					var maxTextWidth = 376;
					
					ctx.font = (15 * sf) + "px Courier New";
					
					while(index < words.length - 1) {
						var sumOfText = "";
						for(var i = 0; i < text[text.length - 1].length; i++) {
							sumOfText += text[text.length - 1][i];
							sumOfText += " ";
						}
						if (ctx.measureText(sumOfText + words[index] + ' ').width < maxTextWidth * sf) {
						  text[text.length - 1].push(words[index]);
						} else {
						  text.push([words[index]]);
						}
						index ++;
					}
					
					ctx.fillStyle = "rgb(115, 180, 68)";
					ctx.fillRect(60 * sf, (offset - 14) * sf, (maxTextWidth + 4) * sf, (7 + text.length * 18) * sf);
					
					ctx.textAlign = "left";
					ctx.fillStyle = "rgb(10, 35, 15)";
					
					for(var i = 0; i < text.length; i++) {
						var xo = 0;
						var currentLine = "";
						for(var j = 0; j < text[i].length; j++) {
							var found = false;
							var t = text[i][j].toLowerCase();
							var last = t.substring(t.length - 1)
							while((last.toUpperCase() == last && last.toLowerCase() == last) && t.length > 0) {
								t = t.substring(0, t.length - 1);
								last = t.substring(t.length - 1)
							}
							for(var k = 0; k < textDictionary.length; k++) {
								if (t == textDictionary[k].name) {
									found = true;
									break;
								}
							}
							if (!found) {
								if (last == "s") {
									t = t.substring(0, t.length - 1);
									for(var k = 0; k < textDictionary.length; k++) {
										if (t == textDictionary[k].name) {
											found = true;
											break;
										}
									}
								}
							}
							if (!found) {
								currentLine += (text[i][j] + " ");
							} else {
								ctx.fillStyle = "rgb(10, 35, 15)";
								ctx.fillText(currentLine, (70 + xo) * sf, offset * sf);
								xo += ctx.measureText(currentLine).width / sf;
								ctx.fillStyle = "rgb(0, 0, 200)";
								ctx.fillText(text[i][j], (70 + xo) * sf, offset * sf);
								var w = ctx.measureText(text[i][j]).width / sf;
								if (mouseInside((67.5 + xo) * sf, (offset - 12) * sf, (w + 5) * sf, 19 * sf)) {
									textSelected = true;
									currentTextSelected = t;
								}
								xo += ctx.measureText(text[i][j] + " ").width / sf;
								currentLine = "";
							}
							ctx.fillStyle = "rgb(10, 35, 15)";
							ctx.fillText(currentLine, (70 + xo) * sf, offset * sf);
						}
						offset += 18;
					}
					
					if (textSelected) {
						var boxWidth = 220;
						var textWidth = 210;
						
						var t = "";
						for(var i = 0; i < textDictionary.length; i++) {
							if (textDictionary[i].name == currentTextSelected) {
								t = textDictionary[i].text;
							}
						}
						
						var words = (t + ' ').split(" ");
						var index = 0;
						var text = [[]];
						
						ctx.font = (15 * sf) + "px Courier New";
						
						while(index < words.length - 1) {
							if (ctx.measureText(text[text.length - 1] + words[index] + ' ').width < textWidth * sf) {
							  text[text.length - 1] += words[index] + " ";
							} else {
							  text.push(words[index] + " ");
							}
							index ++;
						}
						
						var boxHeight = text.length * 18 + 10;
						
						var boxX = -boxWidth / 2;
						var boxY = -boxHeight - 20;
						
						if (boxX + mx / sf < 5) {
							boxX += 5 - (boxX + mx / sf);
						} 
						
						if (boxX + boxWidth + mx / sf > 495) {
							boxX += 495 - (boxX + boxWidth + mx / sf);
						} 
						
						ctx.fillStyle = "rgb(200, 130, 130)";
						ctx.fillRect(boxX * sf + mx, boxY * sf + my, boxWidth * sf, boxHeight * sf);
						
						ctx.fillStyle = "rgb(20, 20, 20)";
						ctx.textAlign = "left";
						for(var i = 0; i < text.length; i++) {
							ctx.fillText(text[i], (boxX + 10) * sf + mx, (boxY + 16 + i * 18) * sf + my);
						}
					}
				}
				if (p.hasAction) {
					ctx.fillStyle = "rgba(80, 40, 0, " + ga + ")";
					ctx.font = (18 * sf) + "px Courier New";
					ctx.textAlign = "left";
					offset += 20;
					
					ctx.fillText("Action: ", 60 * sf, offset * sf);
					
					offset += 20;
				
					var words = (p.actionDescription + ' ').split(" ");
					var index = 0;
					var text = [""];
					
					var maxTextWidth = 376;
					
					ctx.font = (15 * sf) + "px Courier New";
					
					while(index < words.length - 1) {
						if (ctx.measureText(text[text.length - 1] + words[index] + ' ').width < maxTextWidth * sf) {
						  text[text.length - 1] += words[index] + " ";
						} else {
						  text.push(words[index] + " ");
						}
						index ++;
					}
					
					ctx.fillStyle = "rgb(190, 115, 65)";
					ctx.fillRect(60 * sf, (offset - 14) * sf, (maxTextWidth + 4) * sf, (7 + text.length * 18) * sf);
					
					ctx.textAlign = "left";
					ctx.fillStyle = "rgb(30, 10, 17)";
					
					for(var i = 0; i < text.length; i++) {
						ctx.fillText(text[i], 70 * sf, offset * sf);
						offset += 18;
					}
				}
			} else {
				if (!pieceStatsBoard || selectedType != lastpieceStatsBoard) {
					var bx = 67.5 / 25;
					var by = (offset + 25) / 25;
					
					var ox = bx - Math.round(bx);
					var oy = by - Math.round(by);;
					
					pieceStatsBoard = new platform(Math.round(bx), Math.round(by), p.board.w, p.board.h, "pieceStats", {xOffset: ox, yOffset: oy, symbols: p.board.symbols});
					
					console.log(pieceStatsBoard);
					for(var i = 0; i < p.board.pieces.length; i++) {
						var cp = p.board.pieces[i];
						var np = new piece(bx + cp.x, by + cp.y, cp.type, cp.variant, cp.direction, 1, "pieceStats");
						pieceStatsBoard.grid[cp.x - 1][cp.y - 1] = np;
					}
				}
				
				pieceStatsBoard.render();
				
				for(var i = 0; i < p.board.descriptionSymbols.length; i++) {
					renderShape(p.board.descriptionSymbols[i]);
				}
				
				var sx = p.board.w * 25 + 110;
				
				ctx.font = (14 * sf) + "px Courier New";
				ctx.fillStyle = "rgb(20, 20, 20)";
				ctx.textAlign = "left";
				for(var i = 0; i < p.board.description.length; i++) {
					ctx.fillText(p.board.description[i], sx * sf, offset * sf);
					offset += 18;
				}
				
				lastpieceStatsBoard = selectedType;
			}
		}
	}
}

var startingOptions = [];

var isShowingStartingOptions = true;

var currentStartingResources = [{item: "pipe", amount: 3}, {item: "generator", amount: 1}];

var showStartingOptions = function() {
	if (isShowingStartingOptions) {
		ctx.fillStyle = "rgba(100, 100, 100, 0.4)";
		ctx.fillRect(0, 0, 500 * sf, 500 * sf);
		ctx.fillStyle = "rgb(40, 60, 100)";
		ctx.fillRect(30 * sf, 30 * sf, 440 * sf, 440 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.font = (40 * sf) + "px Courier new";
		ctx.textAlign = "center";
		ctx.fillText("Starting options:", 250 * sf, 100 * sf);
		var offset = 0;
		for(var i = 0; i < startingOptions.length; i++) {
			ctx.font = (20 * sf) + "px Courier New";
			ctx.textAlign = "center";
			var w = ctx.measureText(startingOptions[i].name).width / sf;
			ctx.fillStyle = "rgb(60, 90, 150)";
			ctx.fillRect((285 - w) * sf, (125 + i * 38) * sf, (w + 10) * sf, 28 * sf);
			ctx.fillStyle = "rgb(0, 0, 0)";
			ctx.fillText(startingOptions[i].name, (290 - w / 2) * sf, (142 + i * 38) * sf);
			
			ctx.fillStyle = "rgb(60, 90, 150)";
			ctx.fillRect((305) * sf, (125 + i * 38) * sf, 28 * sf, 28 * sf);
			
			if (startingOptions[i].picked) {
				ctx.fillStyle = "rgb(0, 170, 0)";
			} else {
				ctx.fillStyle = "rgb(170, 0, 0)";
			}
			
			ctx.fillRect(309 * sf, (129 + i * 38) * sf, 20 * sf, 20 * sf);
			
			if (mouseInside((305) * sf, (125 + i * 38) * sf, 28 * sf, 28 * sf) && md) {
				md = false;
				if (startingOptions[i].picked) {
					startingOptions[i].picked = false;
					if (startingOptions[i].costs.length) {
						for(var j = 0; j < startingOptions[i].costs.length; j++) {
							for(var k = 0; k < currentStartingResources.length; k++) {
								if (currentStartingResources[k].item == startingOptions[i].costs[j].item) {
									currentStartingResources[k].amount += startingOptions[i].costs[j].amount;
								}
							}
						}
					}
				} else {
					var isGood = true;
					var neededResources = [...startingOptions[i].costs];
					for(var j = 0; j < neededResources.length; j++) {
						for(var k = 0; k < currentStartingResources.length; k++) {
							if (currentStartingResources[k].item == neededResources[j].item) {
								if (currentStartingResources[k].amount < neededResources[j].amount) {
									isGood = false;
									break;
								}
							}
						}
					}
					if (isGood) {
						startingOptions[i].picked = true;
						for(var j = 0; j < neededResources.length; j++) {
							var hasfound = false;
							for(var k = 0; k < currentStartingResources.length; k++) {
								if (currentStartingResources[k].item == neededResources[j].item) {
									hasfound = true;
									currentStartingResources[k].amount -= neededResources[j].amount;
									break;
								}
							}
						}
					}
				}
			}
			
			if (mouseInside((285 - w) * sf, (125 + i * 38) * sf, (w + 10) * sf, 28 * sf)) {
				var w = 200;
				var x = mx / sf - w / 2;
				
				var words = startingOptions[i].description.split(" ");
				var text = [""];
				ctx.font = "16px Courier New";
				for(var j = 0; j < words.length; j++) {
					if (ctx.measureText(text[text.length - 1] + words[j] + " ").width < w + 3) {
						text[text.length - 1] += words[j] + " ";
					} else {
						text.push(words[j] + " ");
					}
				}
				
				var h = text.length * 20 + 5;
				var y = my / sf - h - 10;
				
				if (x < 5) {
					x = 5;
				} 
				if (x > 495 - w) {
					x = 495 - w;
				}
				
				if (y < 5) {
					y = 5;
				}
				
				ctx.fillStyle = "rgb(100, 150, 180)";
				ctx.fillRect(x * sf, y * sf, w * sf, h * sf);
				
				ctx.fillStyle = "rgb(0, 0, 0)";
				ctx.font = (16 * sf) + "px Courier New";
				ctx.textAlign = "left";
				
				for(var j = 0; j < text.length; j++) {
					ctx.fillText(text[j], (x + 6) * sf, (y + 14 + 20 * j) * sf);
				}
			}
			
			offset += 50;
		}
		
		ctx.fillStyle = "rgb(190, 20, 5)";
		ctx.fillRect(185 * sf, 280 * sf, 130 * sf, 50 * sf);
		
		ctx.fillStyle = "rgb(0, 120, 180)"
		ctx.font = (28 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Ready", 250 * sf, 311 * sf);
		
		ctx.lineWidth = 1.5 * sf;
		if (mouseInside(185 * sf, 280 * sf, 130 * sf, 50 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				isPicking = false;
				
				for(var i = 0; i < startingOptions.length; i++) {
					console.log("startingoption: " + i)
					console.log(startingOptions.length)
					if (startingOptions[i].picked) {
						if (activePlayer == 1) {
							var p = p1;
						} else {
							var p = p2;
						}
						if (startingOptions[i].name == "generator swap") {
							for(var j = 0; j < p.shopPool.length; j++) {
								if (p.shopPool[j] == "generator") {
									p.shopPool.splice(j, 1);
									break;
								}
							}
							
							p.items.push({item: "smelter", amount: 1});
						} else if (startingOptions[i].name == "combat base") {
							p.isCombatBase = true;
						} else if (startingOptions[i].name == "early logistics") {
							console.log(p.items)
							p.items.push({item: "jumper", amount: 1});
							for(var j = 0; j < p.items.length; j++) {
								if (p.items[j].item == "pipe") {
									p.items[j].amount -= 2;
								}
								break;
							}
						} else if (startingOptions[i].name == "pillar swap") {
							for(var j = 0; j < p.items.length; j++) {
								if (p.items[j].item == "pipe") {
									p.items[j].amount -= 3;
								}
							}
							for(var j = 0; j < p.items.length; j++) {
								if (p.items[j].item == "generator") {
									p.items[j].amount -= 1;
								}
							}
							p.items.push({item: "pillar", amount: 1});
						}
					}
				}
			}
		}
		ctx.strokeStyle = "rgb(0, 120, 180)";
		ctx.strokeRect(185 * sf, 280 * sf, 130 * sf, 50 * sf);
		
		ctx.fillStyle = "rgb(190, 20, 5)";
		ctx.fillRect(40 * sf, 40 * sf, 80 * sf, 30 * sf);
		
		ctx.fillStyle = "rgb(0, 120, 180)"
		ctx.font = (20 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Hide", 80 * sf, 61 * sf);
		
		ctx.lineWidth = 1.5 * sf;
		
		if (mouseInside(40 * sf, 40 * sf, 80 * sf, 30 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				isShowingStartingOptions = false;
			}
		}
		ctx.strokeStyle = "rgb(0, 120, 180)";
		ctx.strokeRect(40 * sf, 40 * sf, 80 * sf, 30 * sf);
	} else {
		ctx.fillStyle = "rgb(190, 20, 5)";
		ctx.fillRect(40 * sf, 40 * sf, 80 * sf, 30 * sf);
		
		ctx.fillStyle = "rgb(0, 120, 180)"
		ctx.font = (20 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Show", 80 * sf, 61 * sf);
		
		ctx.lineWidth = 1.5 * sf;
		
		if (mouseInside(40 * sf, 40 * sf, 80 * sf, 30 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				isShowingStartingOptions = true;
			}
		}
		ctx.strokeStyle = "rgb(0, 120, 180)";
		ctx.strokeRect(40 * sf, 40 * sf, 80 * sf, 30 * sf);
	}
	
}
var whereAt = "mainMenu";
var menuCycle = 0;
var clickedMultiplayer = false;
var menuConnectingCycle = 0;
var clickedsp = false;
//0-100
var spcycle = 0;

var mainMenu = function() {
	if (spcycle < 40) {
		var soffset = Math.sin(spcycle / 40 * Math.PI / 2) * -60;
	} else {
		var soffset = -60;
	}
	if (clickedsp && spcycle < 100) {
		spcycle ++;
	}
	if (!clickedsp && spcycle > 0) {
		spcycle --;
	}
	ctx.fillStyle = "rgb(10, 35, 80)";
	ctx.fillRect(0, 0, 500 * sf, 500 * sf);
	
	var rad = 250 + Math.sin(menuCycle / 180) * 150;
	
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.beginPath();
	ctx.arc((250 + Math.cos(menuCycle / 60) * rad) * sf, (250 + Math.sin(menuCycle / 60) * rad) * sf, rad * sf, 0, Math.PI * 2, false);
	ctx.fill();
	ctx.beginPath();
	ctx.arc((250 + Math.cos(menuCycle / 60 + Math.PI) * rad) * sf, (250 + Math.sin(menuCycle / 60 + Math.PI) * rad) * sf, rad * sf, 0, Math.PI * 2, false);
	ctx.fill();
	
	ctx.fillStyle = "rgb(150, 130, 210)";
	ctx.font = (35 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Chess But Plumbing", 250 * sf, 50 * sf);
	
	ctx.fillStyle = "rgb(150, 10, 40)";
	ctx.fillRect((130 + soffset) * sf, 90 * sf, 240 * sf, 40 * sf);
	ctx.fillRect(130 * sf, 170 * sf, 240 * sf, 40 * sf);
	
	ctx.fillStyle = "rgb(150, 130, 210)";
	ctx.font = (20 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Play Singleplayer", (250 + soffset) * sf, 115 * sf);
	ctx.fillText("Play Multiplayer", 250 * sf, 195 * sf);
	
	ctx.strokeStyle = "rgb(200, 150, 30)";
	ctx.lineWidth = 1 * sf;
	if (mouseInside((130 + soffset) * sf, 90 * sf, 240 * sf, 40 * sf)) {
		ctx.lineWidth = 3 * sf;
		if (md) {
			md = false;
			if (clickedsp) {
				clickedsp = false;
			} else {
				clickedsp = true;
			}
		}
	}
	/*
	isMultiplayer = false;
			queueTransition(120, "playing");
			initialize();
	*/
	ctx.strokeRect((130 + soffset) * sf, 90 * sf, 240 * sf, 40 * sf);
	
	ctx.lineWidth = 1 * sf;
	if (mouseInside(130 * sf, 170 * sf, 240 * sf, 40 * sf)) {
		ctx.lineWidth = 3 * sf;
		if (md) {
			md = false;
			if (clickedMultiplayer) {
				clickedMultiplayer = false;
			} else {
				clickedMultiplayer = true;
			}
		}
	}
	ctx.strokeRect(130 * sf, 170 * sf, 240 * sf, 40 * sf);
	
	if (clickedMultiplayer && matchStatus != "connecting") {
		ctx.fillStyle = "rgb(150, 10, 40)";
		ctx.fillRect(130 * sf, 216 * sf, 240 * sf, 120 * sf);
		
		ctx.fillStyle = "rgb(150, 130, 210)";
		ctx.font = (20 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Enter Random Queue", 250 * sf, 242 * sf);
		ctx.fillText("Make Private", 250 * sf, 282 * sf);
		ctx.fillText("Join Private", 250 * sf, 322 * sf);
		
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 1 * sf;
		if (mouseInside(130 * sf, 216 * sf, 240 * sf, 40 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				clickedMultiplayer = false;
				queueMatch();
			}
		}
		ctx.strokeRect(130 * sf, 216 * sf, 240 * sf, 40 * sf);
		
		ctx.lineWidth = 1 * sf;
		if (mouseInside(130 * sf, 256 * sf, 240 * sf, 40 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				clickedMultiplayer = false;
				queueMatch(true, true);
			}
		}
		ctx.strokeRect(130 * sf, 256 * sf, 240 * sf, 40 * sf);
		
		ctx.lineWidth = 1 * sf;
		if (mouseInside(130 * sf, 296 * sf, 240 * sf, 40 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				clickedMultiplayer = false;
				var p = prompt("Enter game id");
				if (p != null) {
					queueMatch(true, false, p);
				}
			}
		}
		ctx.strokeRect(130 * sf, 296 * sf, 240 * sf, 40 * sf);
	}
	
	ctx.fillStyle = "rgb(200, 200, 200)";
	ctx.font = (25 * sf) + "px Courier New";
	ctx.textAlign = "left";
	ctx.fillText("Current username: " + username, 12 * sf, 385 * sf);
	ctx.fillStyle = "rgb(230, 230, 230)";
	ctx.fillRect(10 * sf, 400 * sf, 180 * sf, 30 * sf)
	ctx.font = (18 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.fillText("Change Username", 100 * sf, 420 * sf);
	
	ctx.strokeStyle = "rgb(0, 0, 0)";
	ctx.lineWidth = 1 * sf;
	if (mouseInside(10 * sf, 400 * sf, 180 * sf, 30 * sf)) {
		ctx.lineWidth = 3 * sf;
		if (md) {
			md = false;
			var p = prompt("What do you want to change your username to?");
			if (p != null) {
				username = p;
			}
		}
	}
	ctx.strokeRect(10 * sf, 400 * sf, 180 * sf, 30 * sf);
	
	if (matchStatus == "connecting") {
		ctx.fillStyle = "rgb(150, 130, 210)";
		ctx.textAlign = "center";
		ctx.font = (25 * sf) + "px Courier New";
		ctx.fillText("Waiting for other players...", 250 * sf, 270 * sf);
		var a = menuConnectingCycle * Math.PI * 0.03;
		for(var i = 0; i < 6; i++) {
			ctx.fillStyle = "rgba(" + (20 + i * 10) + ", " + (20 + i * 20) + ", " + (80 + i * 4) + ", " + (0.5 + Math.sin(menuConnectingCycle * 0.03) * 0.25) + ")";
			ctx.beginPath();
			ctx.arc((250 + Math.cos(a) * (25 + Math.sin(menuConnectingCycle * 0.03) * 15)) * sf, (235 + Math.sin(a) * 5) * sf, 5 * sf, 0, Math.PI * 2, false);
			ctx.fill();
			a += Math.PI * (1 / 3);
		}
		menuConnectingCycle ++;
		
		ctx.fillStyle = "rgb(230, 30, 20)";
		ctx.fillRect(210 * sf, 290 * sf, 80 * sf, 30 * sf);
		ctx.fillStyle = "rgb(25, 225, 235)";
		ctx.font = (18 * sf) + "px Courier New";
		ctx.fillText("Cancel", 250 * sf, 309 * sf);
		
		ctx.strokeStyle = "rgb(80, 0, 0)";
		ctx.lineWidth = 1 * sf;
		if (mouseInside(210 * sf, 290 * sf, 80 * sf, 30 * sf)) {
			ctx.lineWidth = 3 * sf;
			if (md) {
				md = false;
				matchStatus = "not connected";
				set_status(gameId, "open");
				remove_player(gameId, username);
			}
		}
		ctx.strokeRect(210 * sf, 290 * sf, 80 * sf, 30 * sf);
		
		
	}
	
	ctx.textAlign = "left";
	
	menuCycle += (1.5 + Math.sin(menuCycle / 180) * 0.5) * 0.6;
	
	if (matchStatus == "connected") {
		isMultiplayer = true;
		if (userPlayer == 2) {
			whereAt = "waiting room";
		}
	}
	
	//weird bs
	var textalpha = ((spcycle - 92) / 8);
	
	if (spcycle > 40) {
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 4 * sf;
		if (spcycle < 50) {
			var d = (spcycle - 40) * 2;
		} else {
			var d = 20;
		}
		ctx.beginPath();
		ctx.moveTo(310 * sf, 110 * sf);
		ctx.lineTo((310 + d) * sf, 110 * sf);
		ctx.stroke();
	}
	
	if (spcycle > 50) {
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 4 * sf;
		if (spcycle < 60) {
			var d = (spcycle - 50) * 4;
		} else {
			var d = 40;
		}
		ctx.beginPath();
		ctx.moveTo(330 * sf, (110 - d) * sf);
		ctx.lineTo(330 * sf, (110 + d) * sf);
		ctx.stroke();
	}
	
	if (spcycle > 60) {
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 4 * sf;
		if (spcycle < 66) {
			var d = (spcycle - 60) * 4;
		} else {
			var d = 24;
		}
		ctx.beginPath();
		ctx.moveTo(330 * sf, 72 * sf);
		ctx.lineTo((330 + d) * sf, 72 * sf);
		ctx.stroke();
	}
	
	if (spcycle > 66) {
		if (spcycle < 80) {
			var d = (spcycle - 66) * 6;
		} else {
			var d = 92;
		}
		ctx.fillStyle = "rgb(150, 10, 40)";
		ctx.fillRect(354 * sf, 60 * sf, d * sf, 24 * sf);
		
		ctx.fillStyle = "rgba(150, 130, 210, " + (textalpha) + ")";
		ctx.font = (14 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Normal", 400 * sf, 76 * sf);
		
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 1 * sf;
		if (mouseInside(354 * sf, 60 * sf, d * sf, 24 * sf)) {
			ctx.lineWidth = 2 * sf;
			if (md) {
				md = false;
				isMultiplayer = false;
				queueTransition(120, "pack select");
			}
		}
		ctx.strokeRect(354 * sf, 60 * sf, d * sf, 24 * sf);
	}
	
	//line/rect 2
	
	if (spcycle > 65) {
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 4 * sf;
		if (spcycle < 78) {
			var d = (spcycle - 65) * 4;
		} else {
			var d = 52;
		}
		ctx.beginPath();
		ctx.moveTo(330 * sf, 110 * sf);
		ctx.lineTo((330 + d) * sf, 110 * sf);
		ctx.stroke();
	}
	
	if (spcycle > 78) {
		if (spcycle < 92) {
			var d = (spcycle - 78) * 6;
		} else {
			var d = 92;
		}
		ctx.fillStyle = "rgb(150, 10, 40)";
		ctx.fillRect(382 * sf, 98 * sf, d * sf, 24 * sf);
		
		ctx.fillStyle = "rgba(150, 130, 210, " + (textalpha) + ")";
		ctx.font = (14 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Godmode", 428 * sf, 114 * sf);
		
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 1 * sf;
		if (mouseInside(382 * sf, 98 * sf, d * sf, 24 * sf)) {
			ctx.lineWidth = 2 * sf;
			if (md) {
				md = false;
				devMode = true;
				isMultiplayer = false;
				queueTransition(120, "pack select");
			}
		}
		ctx.strokeRect(382 * sf, 98 * sf, d * sf, 24 * sf);
	}
	
	//line/rect 3
	
	if (spcycle > 70) {
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 4 * sf;
		if (spcycle < 80) {
			var d = (spcycle - 70) * 4;
		} else {
			var d = 40;
		}
		ctx.beginPath();
		ctx.moveTo(330 * sf, 148 * sf);
		ctx.lineTo((330 + d) * sf, 148 * sf);
		ctx.stroke();
	}
	
	if (spcycle > 80) {
		if (spcycle < 94) {
			var d = (spcycle - 80) * 6;
		} else {
			var d = 92;
		}
		ctx.fillStyle = "rgb(150, 10, 40)";
		ctx.fillRect(370 * sf, 136 * sf, d * sf, 24 * sf);
		
		ctx.fillStyle = "rgba(150, 130, 210, " + (textalpha) + ")";
		ctx.font = (14 * sf) + "px Courier New";
		ctx.textAlign = "center";
		ctx.fillText("Tutorial", 416 * sf, 152 * sf);
		
		ctx.strokeStyle = "rgb(200, 150, 30)";
		ctx.lineWidth = 1 * sf;
		if (mouseInside(370 * sf, 136 * sf, d * sf, 24 * sf)) {
			ctx.lineWidth = 2 * sf;
			if (md) {
				md = false;
				queueTransition(90, "tutorial");
			}
		}
		ctx.strokeRect(370 * sf, 136 * sf, d * sf, 24 * sf);
	}
	
};

var currentTips = [];
var currentTip = 0;
var currentIndicator = 0;

var tutoUi = function() {
	currentIndicator = currentTips[currentTip].indicator;
  //tip ui
  ctx.font = (16 * sf) + "px Courier New";
  var words = (currentTips[currentTip].text + ' ').split(" ");
  var index = 0;
  var text = [""];
  while(index < words.length - 1) {
    if (ctx.measureText(text[text.length - 1] + words[index] + ' ').width < (currentTips[currentTip].w - 10) * sf) {
      text[text.length - 1] += words[index] + " ";
    } else {
      text.push(words[index] + " ");
    }
    index ++;
  }

  ctx.fillStyle = "rgb(200, 200, 200)";
  ctx.fillRect(currentTips[currentTip].x * sf, currentTips[currentTip].y * sf, currentTips[currentTip].w * sf, (text.length * 20 + 10) * sf);

  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1.5 * sf;
  if (mouseInside(currentTips[currentTip].x * sf, currentTips[currentTip].y * sf, currentTips[currentTip].w * sf, (text.length * 20 + 10) * sf)) {
    ctx.lineWidth = 3.5 * sf;
    if (md) {
      md = false;
      if (currentTip < currentTips.length - 1) {
        currentTip ++;
      } else {
        currentTip = 0;
      }
    }
  }
  ctx.strokeRect(currentTips[currentTip].x * sf, currentTips[currentTip].y * sf, currentTips[currentTip].w * sf, (text.length * 20 + 10) * sf);

  ctx.fillStyle = "rgb(190, 150, 40)";
  ctx.fillRect(currentTips[currentTip].x * sf, (currentTips[currentTip].y - 35) * sf, 30 * sf, 30 * sf);
  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.beginPath();
  ctx.moveTo((currentTips[currentTip].x + 5) * sf, (currentTips[currentTip].y - 20) * sf);
  ctx.lineTo((currentTips[currentTip].x + 12) * sf, (currentTips[currentTip].y - 27) * sf);
  ctx.lineTo((currentTips[currentTip].x + 12) * sf, (currentTips[currentTip].y - 23) * sf);
  ctx.lineTo((currentTips[currentTip].x + 25) * sf, (currentTips[currentTip].y - 23) * sf);
  ctx.lineTo((currentTips[currentTip].x + 25) * sf, (currentTips[currentTip].y - 17) * sf);
  ctx.lineTo((currentTips[currentTip].x + 12) * sf, (currentTips[currentTip].y - 17) * sf);
  ctx.lineTo((currentTips[currentTip].x + 12) * sf, (currentTips[currentTip].y - 13) * sf);
  ctx.fill();

  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1 * sf;
  if (mouseInside(currentTips[currentTip].x * sf, (currentTips[currentTip].y - 35) * sf, 30 * sf, 30 * sf)) {
    ctx.lineWidth = 2.5 * sf;
    if (md) {
      md = false;
      if (currentTip > 0) {
        currentTip --;
      }
    }
  }
  ctx.strokeRect(currentTips[currentTip].x * sf, (currentTips[currentTip].y - 35) * sf, 30 * sf, 30 * sf);

  ctx.fillStyle = "rgb(0, 0, 0)";
  ctx.textAlign = "left";
  for(var i = 0; i < text.length; i++) {
    ctx.fillText(text[i], (currentTips[currentTip].x + 8) * sf, (currentTips[currentTip].y + 18 + i * 20) * sf);
  }
  
  if (currentIndicator) {
  	if (currentIndicator.on) {
		ctx.fillStyle = "rgb(40, 180, 255, 0.5)";
		ctx.fillRect(currentIndicator.x * sf, currentIndicator.y * sf, currentIndicator.w * sf, currentIndicator.h * sf);
		ctx.strokeStyle = "rgb(40, 180, 255, 0.8)";
		ctx.lineWidth = 2 * sf;
		ctx.strokeRect(currentIndicator.x * sf, currentIndicator.y * sf, currentIndicator.w * sf, currentIndicator.h * sf);
	}
  }
}

var tutoDepth = 0;
var currentPage = "none";
var tutoPage = 0;

var tutos = [
{type: "pipe", tutos: [{name: "starting off"}, {name: "more advanced tricks"}]}, 
{type: "generator", tutos: [{name: "the generator 101"}, {name: "integration (advanced)"}]}, 
{type: "harvester", tutos: [{name: "about the harvester"}]}, 
{type: "chipper", tutos: [{name: "the chipper 101"}]},
{type: "jumper", tutos: [{name: "the jumper"}]},
{type: "polluter", tutos: [{name: "the polluter"}]},
{type: "drill s", tutos: [{name: "the drill s"}]},
{type: "appraiser", tutos: [{name: "the appraiser"}]},
{type: "woodcutter", tutos: [{name: "the woodcutter"}, {name: "advanced woodcutter shenanigans"}]},
{type: "smelter", tutos: [{name: "the smelter"}]},
{type: "piercer", tutos: [{name: "the piercer"}]},
{type: "alpha ray", tutos: [{name: "the alpha ray"}]},
{type: "mosquito", tutos: [{name: "the mosquito"}]},
{type: "passive healer", tutos: [{name: "the passive healer"}]},
{type: "alloy healer", tutos: [{name: "the alloy healer"}]},
{type: "firing array bp", tutos: [{name: "the firing array"}]},
{type: "devastator", tutos: [{name: "the devastator"}]},
{type: "cannon", tutos: [{name: "the cannon"}]},
{type: "drill m", tutos: [{name: "the drill m"}]}];

var inTutorial = false;

var beginTuto = function(name) {
  currentTip = 0;
  inTutorial = true;
  if (name == "starting off") {
    beginTutorialLevel(8, 8,
	  [{item: "pipe", amount: 2}], 
	  [{x: 3, y: 6, type: "chest", variant: 0, direction: "up", player: 1}, 
	  {x: 6, y: 6, type: "chest", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1}], 
	  [{type: "item", x: 3, y: 6, value: "stone"},
	  {type: "item", x: 5, y: 8, value: "wood"}], 
	  [{x: 50, y: 350, w: 200, text: "Welcome! To progress with the tutorial, click this box."},
	  {x: 50, y: 300, w: 400, text: "To win in chess but plumbing, you must destroy your opponent\'s base. Since you're playing as player 1, your opponent's base is the blue one (here!)", indicator: {x: 265, y: 63, w: 70, h: 50, on: true}},
	  {x: 340, y: 300, w: 150, text: "As player 1, this is your base. You must defend it from your opponent.", indicator: {x: 265, y: 240, w: 70, h: 50, on: true}},
	  {x: 150, y: 300, w: 200, text: "Let me introduce you to some of these buttons down here."},
	  {x: 100, y: 300, w: 300, text: "This is the Shop button, where you can buy items with your scrap.", indicator: {x: 395, y: 415, w: 100, h: 40, on: true}},
	  {x: 100, y: 300, w: 300, text: "Below it, you can see what pieces you already have in the place menu.", indicator: {x: 395, y: 455, w: 100, h: 40, on: true}},
	  {x: 100, y: 300, w: 300, text: "Try opening it! I\'ll wait for you", indicator: {x: 395, y: 455, w: 100, h: 40, on: true}},
	  {x: 100, y: 300, w: 300, text: "See those 2 pipes? They can each transport 1 item per turn.", indicator: {x: 200, y: 405, w: 45, h: 45, on: true}},
	  {x: 75, y: 300, w: 350, text: "Right now, we're going to use them to take an item from the left chest (here) and put it in the other chest.", indicator: {x: 249, y: 196, w: 28, h: 32, on: true}},
	  {x: 50, y: 300, w: 400, text: "To start, go ahead and place the pipes facing right (rotate with R) in the highlighted area. You can also change their type using T, but that's not necessary right now.", indicator: {x: 274, y: 198, w: 53, h: 28, on: true}},
	  {x: 100, y: 300, w: 300, text: "Cool! Next, let's learn about a new tool that lets us see more details about pieces on the board. First, close out of this menu (press Q)."},
	  {x: 150, y: 300, w: 200, text: "Next, click on the spyglass icon or press Shift to enter the Scan menu.", indicator: {x: 357, y: 457, w: 36, h: 36, on: true}},
	  {x: 50, y: 300, w: 400, text: "In this menu, you can click on pieces to see their stats or change their properties. Try clicking on the leftmost chest (here) to see what's inside it.", indicator: {x: 248, y: 197, w: 31, h: 32, on: true}},
	  {x: 50, y: 300, w: 400, text: "That's the rock that we'll be transporting with those pipes we placed. Next, try selecting your base.", indicator: {x: 273, y: 247, w: 53, h: 29, on: true}},
	  {x: 100, y: 300, w: 300, text: "Here, you can see the selling button, which allows you to sell resources. Try opening it and selling the wood inside.", indicator: {x: 13, y: 123, w: 64, h: 23, on: true}},
	  {x: 100, y: 300, w: 300, text: "Selling items gives us scrap, which is what we use to buy items in the shop. You can see how much scrap you have here.", indicator: {x: 5, y: 400, w: 150, h: 92, on: true}},
	  {x: 50, y: 300, w: 400, text: "Player 1 starts with 40 scrap, and player 2 starts with 50 (because they go second). You also get 30 scrap at the start of each turn."},
	  {x: 100, y: 300, w: 300, text: "Anyways, let's actually use those pipes! First, exit out of this menu (press Q)."},
	  {x: 100, y: 300, w: 300, text: "Next, click on the check mark icon (here), or press Z.", indicator: {x: 318, y: 457, w: 34, h: 35, on: true}},
	  {x: 50, y: 300, w: 400, text: "For many pieces, their abilities lie in their sequence ability. This menu lets you order the sequence actions for all of your pieces."},
	  {x: 100, y: 300, w: 300, text: "Most pieces can only be sequenced once per turn, with a few exceptions. Pieces that can be sequenced are highlighted green."},
	  {x: 50, y: 300, w: 400, text: "To move the rock from one chest to another, sequence both pipes (left, then right). The pieces play a little animation that you click to progress."},
	  {x: 100, y: 300, w: 300, text: "Woah, you did it! You can try using the scan menu (shift) to see where the rock went, if you want."},
	  {x: 100, y: 300, w: 300, text: "Anyways, that's all for this tutorial. See you in the next one!"}], 1);
  } else if (name == "more advanced tricks") {
  	beginTutorialLevel(5, 5, 
	  [{item: "pipe", amount: 4}], 
	  [{x: 1, y: 3, type: "chest", variant: 0, direction: "up", player: 1},
	  {x: 5, y: 3, type: "chest", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 1, type: "chest", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 5, type: "chest", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 3, type: "chest", variant: 0, direction: "up", player: 1},],
	  [{type: "item", x: 1, y: 3, value: "gold"},
	  {type: "item", x: 3, y: 1, value: "wood"}],
	  [{x: 50, y: 320, w: 200, text: "Welcome to the advanced tutorial! Click me to progress."},
    {x: 50, y: 230, w: 200, text: "For this level, you have 4 pipes to work with (remember to rotate with r and t!)"},
    {x: 100, y: 300, w: 200, text: "There is a gold item in the left chest (here!)", indicator: {x: 194, y: 121, w: 34, h: 33, on: true}},
    {x: 100, y: 300, w: 200, text: "There is also an wood item in the top chest (here!)", indicator: {x: 248, y: 70, w: 31, h: 33, on: true}},
    {x: 100, y: 270, w: 300, text: "Your goal is to move the wood to the bottom chest, and the gold to the right chest. Good luck!"}], 1);
  } else if (name == "the generator 101") {
    beginTutorialLevel(8, 8, 
	  [{item: "generator", amount: 2}], 
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1}],
	  [],
	  [{x: 50, y: 320, w: 300, text: "The generator is one of the most important pieces in chess but plumbing (click me to progress!)"},
    {x: 50, y: 230, w: 200, text: "Each turn, it can generate one energy item, and then pass it to an adjacent piece."},
    {x: 100, y: 300, w: 200, text: "To start, go to the place menu (or click c) and put a generator right here.", indicator: {x: 320, y: 246, w: 34, h: 33, on: true}},
    {x: 100, y: 300, w: 200, text: "Next, go to the scan menu (or press shift) and select the generator tile.", indicator: {x: 320, y: 246, w: 34, h: 33, on: true}},
    {x: 150, y: 295, w: 300, text: "Now, you\'re going to select auto config in the scan menu (here!)", indicator: {x: 12, y: 107, w: 114, h: 25, on: true}},
    {x: 165, y: 295, w: 230, text: "Next, click the active check box (right here!)", indicator: {x: 162, y: 427, w: 27, h: 27, on: true}},
    {x: 195, y: 45, w: 250, text: "Now, you can see a little indicator showing where the generator will try to put the item. Try clicking the rotate button (here!) to make it output to the base.", indicator: {x: 345, y: 427, w: 29, h: 28, on: true}},
    {x: 365, y: 45, w: 120, text: "Cool! Now, close this menu and go to sequencing (or press z)", indicator: {x: 315, y: 455, w: 40, h: 40, on: true}},
    {x: 365, y: 45, w: 120, text: "Just click the generator, and then click the big check mark.", indicator: {x: 320, y: 246, w: 35, h: 34, on: true}},
    {x: 165, y: 295, w: 240, text: "Awesome! Now, you can check your base\'s inventory and see the energy you just created!", indicator: {x: 270, y: 245, w: 35, h: 35, on: true}}], 1);

  } else if (name == "about the harvester") {
    beginTutorialLevel(8, 8, 
	  [{item: "generator", amount: 3}, {item: "harvester", amount: 3}, {item: "pipe", amount: 5}], 
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 3, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
    {x: 5, y: 5, type: "tree", variant: 0, direction: "up", player: "resource"},
    {x: 7, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"}],
	  [],
	  [{x: 50, y: 320, w: 300, text: "The harvester is an important early game economy piece (click me to progress!)"},
    {x: 50, y: 230, w: 200, text: "Each turn, it uses 1 energy item to harvest the resource in front of itself."},
    {x: 100, y: 300, w: 200, text: "You can route these resources back to your base to sell them, or use them in other ways."},
    {x: 100, y: 300, w: 200, text: "To begin, go to the place menu and try placing a harvester here, facing the rock.", indicator: {x: 246, y: 195, w: 34, h: 35, on: true}},
    {x: 150, y: 295, w: 300, text: "Similarly to the generator, the harvester can also auto output."},
    {x: 165, y: 295, w: 230, text: "To power the harvester, put a generator to its left (here)", indicator: {x: 221, y: 196, w: 35, h: 34, on: true}},
    {x: 195, y: 45, w: 250, text: "Now, make the generator output into the harvester (hint: press shift!)"},
    {x: 365, y: 45, w: 120, text: "Now, go back to the place menu and put two pipes going from the harvester to the base. (Remember to use T to change the pipe\'s type!)", indicator: {x: 246, y: 220, w: 33, h: 59, on: true}},
    {x: 355, y: 45, w: 130, text: "Once you\'ve done that, go ahead and sequence (press Z), starting with the generator, then the harvester, then the pipes."},
    {x: 165, y: 295, w: 240, text: "Cool! Now, you can check your base\'s storage and see the stone you just got.", indicator: {x: 270, y: 245, w: 35, h: 35, on: true}},
    {x: 105, y: 295, w: 300, text: "Now, I\'m gonna show you a cool technique you can use to save pipes. First, put a harvester facing the gold.", indicator: {x: 346, y: 196, w: 32, h: 34, on: true}},
    {x: 105, y: 285, w: 280, text: "Now, instead of putting the generator to the side of the harvester, put the generator under it (here!).", indicator: {x: 346, y: 222, w: 31, h: 31, on: true}},
    {x: 105, y: 285, w: 280, text: "Next, make the generator output into the harvester (hint: press shift!)"},
    {x: 105, y: 285, w: 280, text: "Here\'s where things get a little confusing. Go ahead and make the harvester output into the generator."},
    {x: 105, y: 285, w: 280, text: "This lets us take the resource out of the generator instead of the harvester, meaning we now use one less pipe!"},
    {x: 105, y: 285, w: 280, text: "Now, use pipes to connect the generator to the base. (remember, change pipes with R and T!)"},
    {x: 105, y: 285, w: 280, text: "Now that you\'ve done that, its time to sequence! (press Z)."},
    {x: 105, y: 285, w: 280, text: "For this set of pieces, always go in the order generator, harvester, pipes. Click the check mark when you\'re done."},
    {x: 105, y: 285, w: 280, text: "Awesome! You can see the gold in your base now, if you want. You could even practice selling the resources you got."},
    {x: 105, y: 285, w: 280, text: "By the way, you can check the items left to harvest in a resource in the scan menu (shift)."},
    {x: 105, y: 285, w: 280, text: "Next, I challenge you to harvest from the tree in whichever way you want. Good luck!"}], 1);

  } else if (name == "the chipper 101") {
  	beginTutorialLevel(8, 8,
	  [{item: "generator", amount: 2}, {item: "chipper", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1}], 
	  [],
	  [{x: 10, y: 100, w: 180, text: "Welcome to the chipper tutorial! To progress with the tutorial, click this box."},
	  {x: 160, y: 250, w: 220, text: "As I\'ve told you before, you\'re primary goal in this game is to destroy your opponent\'s base (here!)", indicator: {x: 265, y: 63, w: 70, h: 50, on: true}},
	  {x: 160, y: 250, w: 140, text: "To do that, you use attacking pieces, like the chipper!"},
	  {x: 160, y: 280, w: 250, text: "Let\'s start by placing a chipper here. It has to be this far from our base, since it has limited range.", indicator: {x: 271, y: 171, w: 33, h: 34, on: true}},
	  {x: 160, y: 280, w: 250, text: "The chipper needs power to shoot, so let\'s put a generator here.", indicator: {x: 271, y: 195, w: 33, h: 34, on: true}},
	  {x: 160, y: 280, w: 250, text: "Remember to make the generator auto-output into the chipper! (hint: press shift)", indicator: {x: 271, y: 195, w: 33, h: 34, on: true}},
	  {x: 40, y: 290, w: 300, text: "Once you\'ve done that, go to sequencing (press Z) and select the generator, then the chipper."},
	  {x: 40, y: 290, w: 300, text: "Sequencing the chipper makes it consume all energy items in its inventory, and convert them into stored energy. Up to 2 energy can be converted by the chipper per turn."},
	  {x: 40, y: 290, w: 300, text: "Now that you\'ve done that, select the chipper (press shift)."},
	  {x: 200, y: 300, w: 230, text: "Some pieces (like the chipper) have an activated ability. This ability can be activated unlimited times per turn.", indicator: {x: 12, y: 126, w: 77, h: 27, on: true}},
	  {x: 200, y: 300, w: 230, text: "When activated, the chipper consumes 1 stored energy to shoot for 1 damage, hitting the first thing in front of it."},
	  {x: 200, y: 300, w: 230, text: "It has a range of up to 4 tiles (looks like this)", indicator: {x: 276, y: 73, w: 22, h: 103, on: true}},
	  {x: 200, y: 300, w: 230, text: "Anyways, you can shoot it now! (press activate)", indicator: {x: 11, y: 128, w: 78, h: 24, on: true}},
	  {x: 200, y: 300, w: 230, text: "Pew! Now, click on the opponent\'s base indicator, and see the damage you did.", indicator: {x: 273, y: 71, w: 32, h: 35, on: true}},
	  {x: 200, y: 300, w: 230, text: "Each base starts with 5 health, by the way, and hitting any part of a base will damage it.", indicator: {x: 273, y: 71, w: 32, h: 35, on: true}},
	  {x: 200, y: 300, w: 230, text: "This concludes the tutorial, see you in the next one!", indicator: {x: 273, y: 71, w: 32, h: 35, on: true}}], 1);
  } else if (name == "the jumper") {
    beginTutorialLevel(8, 8,
	  [{item: "generator", amount: 5}, {item: "harvester", amount: 3}, {item: "jumper", amount: 2}, {item: "pipe", amount: 1}, {item: "chipper", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 6, y: 5, type: "tree", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 10, y: 100, w: 180, text: "Welcome to the jumper tutorial! Click me to progress."},
	  {x: 160, y: 250, w: 220, text: "Today, we\'re gonna learn about one of the most important pieces for routing, that being the jumper."},
	  {x: 160, y: 250, w: 140, text: "First, let\'s try to mine from the gold. Place a harvester here.", indicator: {x: 373, y: 197, w: 31, h: 31, on: true}},
	  {x: 160, y: 280, w: 250, text: "Next, let\'s place a generator here. Remember to make it auto-output to the harvester.", indicator: {x: 373, y: 220, w: 31, h: 33, on: true}},
	  {x: 160, y: 280, w: 150, text: "But wait, how are we gonna get the resources with only 1 pipe??"},
	  {x: 160, y: 280, w: 250, text: "I\'ll teach you! First, place a jumper here, facing left.", indicator: {x: 348, y: 198, w: 30, h: 30, on: true}},
    {x: 160, y: 280, w: 250, text: "Next, place one here, facing down.", indicator: {x: 297, y: 197, w: 31, h: 32, on: true}},
    {x: 160, y: 280, w: 250, text: "Finally, make the harvester auto output into the rightmost jumper (hint: press shift)."},
	  {x: 40, y: 290, w: 300, text: "When the jumper is sequenced, it will try to put the item inside of itself 2 spaces ahead. In this cause, you would use them to transfer the gold to the base."},
    {x: 40, y: 290, w: 300, text: "Go to sequencing (press Z!), and go in this order: generator, harvester, left-facing jumper, down-facing jumper."},
    {x: 40, y: 290, w: 300, text: "Now, check your base. Hopefully it worked :D. If it didn't, maybe try again..?"},
    {x: 40, y: 290, w: 300, text: "Fun fact, you can actually use jumpers more than once per turn!"},
    {x: 40, y: 290, w: 300, text: "Let's try to use that feature here. First, start by putting a harvester here with a generator adjacent to it. Remember to auto out!", indicator: {x: 323, y: 197, w: 31, h: 31, on: true}},
    {x: 40, y: 290, w: 300, text: "Now, let's make the harvester output into either jumper, and sequence it (press Z!) to make it go to the base."},
    {x: 40, y: 290, w: 300, text: "Woah, that was crazy! let's use them for one last thing. First, put a chipper here, facing up.", indicator: {x: 296, y: 145, w: 34, h: 34, on: true}},
    {x: 40, y: 290, w: 300, text: "Next, let's put a generator here and make it output into the jumper.", indicator: {x: 297, y: 222, w: 31, h: 31, on: true}},
    {x: 40, y: 290, w: 300, text: "Now, put another generator here and make it output as well. (press shift!)", indicator: {x: 272, y: 198, w: 31, h: 31, on: true}},
    {x: 40, y: 290, w: 300, text: "Next, let's put a tool I haven't showed you yet to use. First, close out of this menu (press q!)"},
    {x: 40, y: 290, w: 300, text: "Then, select this button right here (or press A!)", indicator: {x: 357, y: 417, w: 37, h: 37, on: true}},
    {x: 40, y: 290, w: 300, text: "In this menu (the rotate menu), you can rotate pieces and change their variant. You can do this to 2 pieces per turn."},
    {x: 40, y: 290, w: 300, text: "Select the leftmost jumper (here!), and select rotate piece. Then, rotate it facing up with the big spinning button.", indicator: {x: 296, y: 196, w: 33, h: 34, on: true}},
    {x: 40, y: 290, w: 300, text: "Now you can sequence! (press Z). Since you can't activate the same piece twice here, only sequence one generator and the jumper."},
    {x: 40, y: 290, w: 300, text: "Once you did that, now you can go back and sequence the other generator, the jumper (again), and the chipper (in that order)."},
    {x: 40, y: 290, w: 300, text: "If you want, you can also make the jumper face down again (pieces you select for rotating reset every turn)"},
    {x: 40, y: 290, w: 300, text: "You can also shoot the chipper if you want the satisfaction, but that's the end of the turorial!"}], 3);
  } else if (name == "the polluter") {
    beginTutorialLevel(8, 8,
    [{item: "polluter", amount: 1}, {item: "generator", amount: 2}, {item: "harvester", amount: 2}, {item: "pipe", amount: 3}, {item: "chipper", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 5, y: 6, type: "tree", variant: 0, direction: "up", player: "resource"},
    {x: 3, y: 6, type: "tree", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 180, text: "Welcome to the polluter tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 180, text: "This is gonna be one of the more complicated tutorials, so bear with me."},
    {x: 100, y: 300, w: 300, text: "First, let's place the polluter itself right here, with the arrow facing up.", indicator: {x: 271, y: 196, w: 32, h: 58, on: true}},
    {x: 100, y: 300, w: 350, text: "Basically, the polluter's ability turns 2 wood into 4 energy. However, it's a little more complicated than that."},
    {x: 200, y: 300, w: 250, text: "To use its ability, you need at least 2 wood in this part of it.", indicator: {x: 272, y: 222, w: 31, h: 32, on: true}},
    {x: 200, y: 260, w: 280, text: "When the input piece is sequenced, this part fills its inventory (with a size of 4) with energy items.", indicator: {x: 270, y: 195, w: 36, h: 35, on: true}},
    {x: 200, y: 260, w: 280, text: "Finally, the piece with the energy can route it to any of the surrounding pieces in this range.", indicator: {x: 246, y: 172, w: 84, h: 84, on: true}},
    {x: 10, y: 275, w: 420, text: "Now, I'm gonna show you how to actually make that happen! First, place 2 harvesters adjacent to the polluter's input tile to harvest the trees, and make them auto out into the polluter."},
    {x: 130, y: 305, w: 300, text: "Next, place 2 generators to power both of the harvesters. Remember to auto out!"},
    {x: 130, y: 305, w: 300, text: "Now, sequence both harvester-generator setups and then sequence the input portion of the polluter."},
    {x: 130, y: 305, w: 300, text: "Now, enter the scan menu. You should be able to see the energy inside the polluter output part."},
    {x: 50, y: 305, w: 400, text: "Now that we have all this energy, let's actually use it! First, we can place a chipper here to use 2 out of the 4 energy we made.", indicator: {x: 272, y: 172, w: 30, h: 31, on: true}},
    {x: 50, y: 305, w: 320, text: "Then, go back to the scan menu and click on the output part of the polluter.", indicator: {x: 272, y: 197, w: 30, h: 31, on: true}},
    {x: 50, y: 305, w: 320, text: "Next, click on the routing button here to open the routing menu (here!).", indicator: {x: 11, y: 168, w: 71, h: 21, on: true}},
    {x: 150, y: 285, w: 320, text: "In this menu, you can choose the output locations for your energy. Start by clicking on the output tile highlighted yellow.", indicator: {x: 11, y: 168, w: 71, h: 21, on: true}},
    {x: 150, y: 285, w: 220, text: "Then, select one of the harvesters that are highlighted green."},
    {x: 50, y: 285, w: 380, text: "Boom! That's routing! In the main menu for it, you can also see the routes you already have as well as cancel them. They also reset every time you route."},
    {x: 150, y: 285, w: 260, text: "Next, send an energy to the other harvester, and then send 2 to the chipper up top."},
    {x: 130, y: 285, w: 300, text: "Finally, to make all this happen, just sequence the output tile of the polluter, and then the chipper to convert the energy."},
    {x: 130, y: 285, w: 300, text: "Now, the harvesters have energy for next turn, allowing this process to continue without the generators."},
    {x: 130, y: 285, w: 300, text: "For this transition, I'm gonna show you a valuable trick: repackaging! First, click the delete button (here!)", indicator: {x: 319, y: 417, w: 32, h: 34, on: true}},
    {x: 130, y: 285, w: 300, text: "Next, click on one of the generators and press repackage, or press R."},
    {x: 60, y: 285, w: 400, text: "Repackaging a piece removes it after the end of your turn, returning it to your place menu inventory the next turn. Pieces that have been damaged or healed cannot be repackaged."},
    {x: 130, y: 285, w: 300, text: "For the moment, there is no limit to how many pieces you can repackage in one turn. Go ahead and repackage the other generator."},
    {x: 130, y: 285, w: 300, text: "Now, you can mess around if you want, but this concludes the tutorial. Good job!"}], 3)
  } else if (name == "the drill s") {
    beginTutorialLevel(8, 8,
    [{item: "drill s", amount: 1}, {item: "generator", amount: 1}, {item: "pipe", amount: 3}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "rock", variant: 0, direction: "up", player: "resource"},
    {x: 3, y: 6, type: "tree", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 180, text: "Welcome to the drill s tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 330, text: "The drill s (s indicating small) is a powerful early game economy piece. It uses 1 energy to create 1 stone, but on its 2nd, 5th, 9th, etc. turns it creates gold instead."},
    {x: 100, y: 300, w: 300, text: "The advantage of the drill is that it does not require a resource to obtain items from, instead mining from the board itself."},
	{x: 100, y: 300, w: 300, text: "First, let's start by placing a drill here. (orientation does not matter)", indicator: {x: 346, y: 221, w: 32, h: 58, on: true}},
	{x: 100, y: 300, w: 150, text: "Next, connect it to the base using a pipe."},
	{x: 60, y: 300, w: 400, text: "Finally, add a generator somewhere adjacent to it, and make sure to auto output into the drill. The components of the drill s all share an inventory."},
	  {x: 100, y: 300, w: 300, text: "Now, we can sequence it (press Z). For this piece, the sequence order is the same as for a generator-harvester system."},
	  {x: 100, y: 300, w: 300, text: "Once you've sequenced it, open the scan menu (press shift) and select the spiral component of the drill s."},
	  {x: 100, y: 300, w: 300, text: "Here, you can see what it's next resource will be, which in this case is gold.", indicator: {x: 11, y: 128, w: 117, h: 20, on: true}},
	  {x: 100, y: 300, w: 300, text: "Anyways, that's all for this tutorial. See you in the next one!"}], 3);
  } else if (name == "the appraiser") {
  	beginTutorialLevel(8, 8,
    [{item: "appraiser", amount: 2}, {item: "harvester", amount: 1}, {item: "generator", amount: 1}, {item: "pipe", amount: 6}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},], 
	  [],
	  [{x: 100, y: 300, w: 180, text: "Welcome to the appraiser tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 330, text: "The appraiser is a cool economy piece, which allows you to get scrap from items without consuming them."},
    {x: 50, y: 300, w: 410, text: "When sequenced, if there is an item inside, it will give a portion of its value in scrap, leaving the item in its inventory. Higher value items give more scrap."},
	{x: 100, y: 300, w: 300, text: "First, place a harvester here, facing the gold.", indicator: {x: 196, y: 197, w: 33, h: 33, on: true}},
	{x: 100, y: 300, w: 300, text: "Next, put a generator below it. Then, make them auto-out into each other.", indicator: {x: 197, y: 221, w: 31, h: 32, on: true}},
	{x: 60, y: 300, w: 400, text: "Then, make the gold route into the base using pipes (remember R and T!)"},
	  {x: 100, y: 300, w: 300, text: "Next, sequence it so that the gold goes into the base."},
	  {x: 100, y: 300, w: 300, text: "Now, let's use those appraisers. First, place one right here, and put a pipe leading from the base into the appraiser.", indicator: {x: 347, y: 247, w: 31, h: 31, on: true}},
	  {x: 100, y: 300, w: 300, text: "Next, sequence the pipe, then the appraiser. You can see the resource inside the appraiser :D"},
	  {x: 100, y: 300, w: 300, text: "That should have given you 17 scrap, since there was 1 gold in the appraiser."},
	  {x: 100, y: 300, w: 300, text: "By the way, you can chain your appraisers into each other. My challenge for you is to chain 2 appraisers together here."},
	  {x: 100, y: 300, w: 300, text: "Anyways, that's the end of this tutorial. See you later!"}], 3);
  } else if (name == "the woodcutter") {
  	beginTutorialLevel(8, 8,
    [{item: "woodcutter", amount: 1}, {item: "harvester", amount: 1}, {item: "generator", amount: 2}, {item: "pipe", amount: 2}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 3, y: 6, type: "tree", variant: 0, direction: "up", player: "resource"},
	  {x: 4, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 180, text: "Welcome to the woodcutter tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 330, text: "The woodcutter lets you convert energy into wood, as long as it already has a wood in its inventory."},
    {x: 150, y: 300, w: 260, text: "First, put it down here with the saw facing up.", indicator: {x: 273, y: 195, w: 30, h: 58, on: true}},
	{x: 50, y: 300, w: 420, text: "By the way, the woodcutter components share an inventory. When the body is sequenced, it converts all energy items into stored energy (once per turn).", indicator: {x: 274, y: 223, w: 29, h: 30, on: true}},
	{x: 40, y: 300, w: 440, text: "When the saw is sequenced, one stored energy is consumed to do 2 damage to the tile in front (here), and make 1 wood if there are wood items already inside. The saw can be sequenced multiple times per turn.", indicator: {x: 274, y: 172, w: 28, h: 31, on: true}},
	{x: 60, y: 300, w: 400, text: "This makes it good for destroying unwanted resource tiles (like this rock), as well as being good with things like the polluter that use wood."},
	  {x: 100, y: 300, w: 300, text: "To get it working, place a harvester facing the tree with a generator next to it, outputting into the woodcutter."},
	  {x: 100, y: 300, w: 300, text: "Now, put another generator to the right of the woodcutter's saw (here), outputting into it as well.", indicator: {x: 298, y: 197, w: 29, h: 32, on: true}},
	  {x: 50, y: 300, w: 400, text: "With this setup, you can make 1 wood per turn without being limited by resource tiles! Now, connect the woodcutter to the base using a pipe."},
	  {x: 50, y: 300, w: 400, text: "Cool! Sequencing this is a little tricky. Just make sure to have all the items inside before converting the energy and cutting the wood. Take your time!"},
	  {x: 50, y: 300, w: 400, text: "Awesome, now you should be able to see the wood you made in your base. Remember to keep at least 1 wood inside the woodcutter so it can keep working."},
	  {x: 100, y: 300, w: 300, text: "That's the end of this tutorial, see ya :)"}], 3);
  } else if (name == "advanced woodcutter shenanigans") {
  	beginTutorialLevel(8, 8,
    [{item: "polluter", amount: 2}, {item: "woodcutter", amount: 1}, {item: "pipe", amount: 2}, {item: "jumper", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 7, type: "woodcutter body", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 6, type: "woodcutter saw", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"}], 
	  [{type: "item", x: 3, y: 7, value: "wood"},
	  {type: "item", x: 3, y: 7, value: "energy"},
	  {type: "item", x: 3, y: 7, value: "energy"}],
	  [{x: 100, y: 300, w: 300, text: "Now, this tutorial is gonna get pretty crazy. The goal today is gonna be to use the woodcutter offensively."},
    {x: 100, y: 300, w: 330, text: "This woodcutter over here already has wood and energy in it, so we're gonna make it output into a polluter.", indicator: {x: 248, y: 196, w: 31, h: 57, on: true}},
    {x: 150, y: 300, w: 260, text: "Let's put that polluter here, and place a pipe going from the woodcutter to the polluter.", indicator: {x: 273, y: 172, w: 30, h: 55, on: true}},
	{x: 100, y: 300, w: 300, text: "Next, put a jumper here, and a pipe going from the woodcutter to the jumper.", indicator: {x: 223, y: 197, w: 30, h: 30, on: true}},
	  {x: 100, y: 300, w: 300, text: "This setup lets us route 2 wood from the woodcutter to the polluter per turn."},
	  {x: 100, y: 300, w: 300, text: "Now, let's go to sequencing to convert the woodcutter's energy, cut its wood once, and route 1 piece of wood to the polluter."},
	  {x: 100, y: 300, w: 300, text: "With the remaining energy, once again cut the wood, and use the other route you built to send that other wood to the polluter as well."},
	  {x: 100, y: 300, w: 300, text: "Great, now we have enough wood to activate the polluter! Now (and bare with me), put a woodcutter here, facing the opponent's base.", indicator: {x: 271, y: 95, w: 32, h: 60, on: true}},
	  {x: 50, y: 300, w: 400, text: "What we want to do is to send it enough energy to destroy the opponent's base. Normally, we would use something like pipes, but desperate times call for desperate measures..."},
	  {x: 50, y: 300, w: 400, text: "In this instance, we are going to use another polluter in order to chain their routing abilities, bringing the energy from one to another, and then to the woodcutter."},
	  {x: 50, y: 300, w: 400, text: "Now, let's do that! Place a polluter right here, with the smokestack facing up.", indicator: {x: 297, y: 146, w: 32, h: 57, on: true}},
	  {x: 100, y: 300, w: 300, text: "Next, let's plan our routing. For this, first sequence the input component of our first polluter.", indicator: {x: 272, y: 194, w: 32, h: 36, on: true}},
	  {x: 100, y: 300, w: 300, text: "Now, go to the scan menu and click on the polluter's output tile. Once you've done that, go to routing as well.", indicator: {x: 272, y: 171, w: 31, h: 34, on: true}},
	  {x: 100, y: 300, w: 300, text: "Next, send all 4 energy from the original polluter to the new one's smokestack tile.", indicator: {x: 298, y: 147, w: 30, h: 30, on: true}},
	  {x: 100, y: 300, w: 300, text: "Now, you're gonna want to do the same thing with the new polluter, this time sending it to the woodcutter.", indicator: {x: 272, y: 121, w: 32, h: 33, on: true}},
	  {x: 100, y: 300, w: 300, text: "Finally, we can activate both polluters, convert the received energy, and saw the opponent's base!"},
	  {x: 100, y: 300, w: 300, text: "Admittedly, this was all pretty overkill. Placing and deleting 3 pipes would have done the same thing for cheaper."},
	  {x: 100, y: 300, w: 300, text: "But you gotta admit, that felt pretty cool to do c: . That's the end of the tutorial, btw."},
	  {x: 100, y: 300, w: 300, text: "Now get out!"}], 3);
  } else if (name == "the smelter") {
  	beginTutorialLevel(8, 8,
    [{item: "generator", amount: 2}, {item: "harvester", amount: 2}, {item: "smelter", amount: 1}, {item: "pipe", amount: 5}, {item: "jumper", amount: 2}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the smelter tutorial. Click me to progress!"},
    {x: 50, y: 300, w: 400, text: "The smelter is the last tier 1 economy piece that I'm going to cover, with the others having been the appriaser, drill s and woodcutter."},
    {x: 90, y: 300, w: 350, text: "Basically, the smelter converts gold into alloys, which are a more valuable item. To start, place a smelter here, with the smokestack being in the bottom right.", indicator: {x: 222, y: 197, w: 57, h: 57, on: true}},
	{x: 100, y: 300, w: 300, text: "This is the output tile, which is where the alloys will go once the smelter is sequenced.", indicator: {x: 246, y: 222, w: 34, h: 32, on: true}},
	  {x: 50, y: 300, w: 400, text: "You can technically use any other tile to input gold, as sequencing pulls all items from the 2 input components into the info panel component (here).", indicator: {x: 223, y: 197, w: 30, h: 31, on: true}},
	  {x: 50, y: 300, w: 400, text: "To get it working, go ahead and place a harvester and generator over here to harvest gold and put it in the smelter. Make sure to auto-output!", indicator: {x: 197, y: 198, w: 32, h: 54, on: true}},
	  {x: 100, y: 300, w: 300, text: "Now, sequence the generator, harvester and smelter. You should be able to see the alloy it made in the smelter's output component."},
	  {x: 100, y: 300, w: 300, text: "Cool! If you see the alloy there, go ahead and place a pipe connecting the smelter to the base and claim your hard earned alloy."},
	  {x: 100, y: 300, w: 300, text: "Now, if you want, you can try and use the pieces available to you to harvest the other gold and put it in the smelter."},
	  {x: 100, y: 300, w: 300, text: "Anyways, that's all for this tutorial. See you in the next one!"}], 3);
  } else if (name == "the piercer") {
  	beginTutorialLevel(8, 8,
    [{item: "generator", amount: 2}, {item: "piercer", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 4, type: "harvester", variant: 0, direction: "down", player: 2},
	  {x: 4, y: 3, type: "generator", variant: 0, direction: "up", player: 2},
	  {x: 4, y: 2, type: "pipe", variant: 1, direction: "up", player: 2},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 4, y: 5, type: "tree", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the piercer tutorial. Click me to progress!"},
    {x: 60, y: 300, w: 380, text: "The piercer is a tier 1 attacking piece that uses 2 energy to deal 1 damage to all pieces in front of itelf up to 7 tiles away."},
    {x: 120, y: 300, w: 180, text: "To start, place one right here, facing up.", indicator: {x: 273, y: 197, w: 29, h: 32, on: true}},
	  {x: 100, y: 300, w: 300, text: "Next, place 2 generators adjacent to the piercer, with each one outputting into it."},
	  {x: 50, y: 300, w: 400, text: "The piercer works very similarly to the chipper in that sequencing it converts energy items into stored energy, which it uses to fire."},
	  {x: 100, y: 300, w: 300, text: "Now, go ahead and sequence the generators and the piercer, and activate the piercer."},
	  {x: 50, y: 300, w: 400, text: "Pew! The piercer is great for situations like this where there are many pieces in a line, or when there are objects blocking the opponent's base."},
	  {x: 150, y: 300, w: 200, text: "Anyways, that concludes this tutorial. See you!"}], 4);
  } else if (name == "the alpha ray") {
  	beginTutorialLevel(8, 8,
    [{item: "generator", amount: 2}, {item: "alpha ray", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 4, y: 5, type: "tree", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"}], 
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the alpha ray tutorial. Click me to progress!"},
	  {x: 50, y: 300, w: 400, text: "Just as some background, this is one of 3 pieces in the turn 4 and 6 unlock pools, with the other options being the piercer and mosquito."},
    {x: 100, y: 300, w: 300, text: "The alpha ray is another tier 1 attacking piece, using 2 energy to shoot a 2 damage non-piercing beam."},
    {x: 100, y: 300, w: 300, text: "Additionally, the alpha ray cannot hit the tile directly in front of itself."},
	  {x: 100, y: 300, w: 300, text: "To use this fact to our advantage, go ahead and place the alpha ray here, facing up.", indicator: {x: 273, y: 198, w: 29, h: 29, on: true}},
	  {x: 100, y: 300, w: 300, text: "When it fires, this alpha ray will skip over the tree in front of it, hitting the opponent's base instead."},
	  {x: 50, y: 300, w: 400, text: "Other than that, the alpha ray is nearly identical to the piercer. If you want to practice, try using generators to load and fire the alpha ray."},
	  {x: 50, y: 300, w: 400, text: "Anyways, that concludes this tutorial. See you in the next one!"}], 4);
  } else if (name == "the mosquito") {
  	beginTutorialLevel(8, 8,
    [{item: "mosquito", amount: 4}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 3, y: 6, type: "polluter stack", variant: 0, direction: "down", player: 1},
	  {x: 3, y: 7, type: "polluter input", variant: 0, direction: "up", player: 1}], 
	  [{type: "item", x: 3, y: 7, value: "wood"},
	  {type: "item", x: 3, y: 7, value: "wood"}],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the mosquito tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 300, text: "The mosquito is a cheap single-use missile with 1 hp, requiring 1 energy to fire. It can also auto-output."},
    {x: 100, y: 300, w: 300, text: "It deals 1 damage when fired, which increases to 2 if it is left on the board for at least 1 turn."},
	  {x: 50, y: 300, w: 400, text: "This piece is great for burst barrages, or future planning / insurance. Today, we'll be constructing a barrage!"},
	  {x: 100, y: 300, w: 300, text: "To start, place the 4 mosquitos like this to allow the polluter to route energy into them.", indicator: {x: 273, y: 146, w: 31, h: 108, on: true}},
	  {x: 100, y: 300, w: 300, text: "Next, make this mosquito output into the topmost one to get it the energy it needs.", indicator: {x: 271, y: 172, w: 32, h: 32, on: true}},
	  {x: 50, y: 300, w: 400, text: "Now, let's set up routing. Go to the polluter's smokestack component and make it give 1 energy to each mosquito, and 1 extra to the one that's auto-outputting."},
	  {x: 50, y: 300, w: 400, text: "Next, we can sequence! First, convert the wood to energy in the polluter, then sequence the smokestack, and then sequence all of the mosquitos from bottom to top."},
	  {x: 50, y: 300, w: 400, text: "Now, you can fire the mosquitos! Remember to start from the top, as otherwise they will crash into each other."},
	  {x: 100, y: 300, w: 300, text: "Anyways, that concludes this tutorial. See you in the next one!"}], 4);
  } else if (name == "the passive healer") {
  	beginTutorialLevel(8, 8,
    [{item: "passive healer", amount: 2}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 3, type: "piercer", variant: 0, direction: "down", player: 2},
	  {x: 4, y: 3, type: "generator", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 2, type: "generator", variant: 0, direction: "up", player: 2}], 
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the passive healer tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 300, text: "The passive healer is unlocked automatically on turn 5, along with the alloy healer and firing array bp."},
	  {x: 100, y: 300, w: 300, text: "To start, go ahead and place one right here.", indicator: {x: 270, y: 222, w: 34, h: 32, on: true}},
	  {x: 40, y: 300, w: 420, text: "When sequenced, it will progress its counter by 1. If activated when the counter is at 2, it resets to 0 and heals all units in this area (not including itself) by 1 hp. (the counter starts at 1)", indicator: {x: 248, y: 196, w: 80, h: 82, on: true}},
	  {x: 100, y: 300, w: 300, text: "To counter this piercer, go ahead and place another passive healer right here, and sequence both of them.", indicator: {x: 298, y: 222, w: 30, h: 30, on: true}},
	  {x: 50, y: 300, w: 400, text: "This setup allows the base to be healed each turn, with the damage hitting one of the healers being partially mitigated by the other's healing."},
	  {x: 50, y: 300, w: 400, text: "Now, you can activate both of them to heal each other and the base. Each one will heal the base by 2, as each healer encompasses 2 base tiles."},
	  {x: 100, y: 300, w: 300, text: "Anyways, that's the end of this tutorial. See you later!"}], 6);
  } else if (name == "the alloy healer") {
  	beginTutorialLevel(8, 8,
    [{item: "alloy healer", amount: 2}, {item: "pipe", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
    {x: 8, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
    {x: 1, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 1, y: 6, type: "harvester", variant: 0, direction: "up", player: 1},
	  {x: 1, y: 7, type: "generator", variant: 0, direction: "up", player: 1},
	  {x: 2, y: 7, type: "smelter info", variant: 0, direction: "right", player: 1},
	  {x: 3, y: 6, type: "smelter output", variant: 0, direction: "left", player: 1},
	  {x: 2, y: 6, type: "smelter input", variant: 0, direction: "down", player: 1},
	  {x: 3, y: 7, type: "smelter input", variant: 0, direction: "up", player: 1}],
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the alloy healer tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 300, text: "The alloy healer is a cheap piece which heals cardinally adjacent tiles by 1 whenever it auto-outputs an alloy item."},
	{x: 50, y: 300, w: 400, text: "This makes it good for setups involving the smelter, letting you get some cheap base healing in while fortifying other tiles around your base."},
	{x: 50, y: 300, w: 400, text: "Keep in mind, however, that you cannot repackage pieces that have already been healed or damaged."},
	  {x: 100, y: 300, w: 300, text: "To start, make the generator output into the harvester, and make the harvester output into the smelter."},
	  {x: 100, y: 300, w: 300, text: "Next, place both alloy healers here, and then put a pipe going from the smelter to the first healer.", indicator: {x: 272, y: 221, w: 57, h: 32, on: true}},
	  {x: 100, y: 300, w: 300, text: "Now, make the alloy healers auto-output such that the alloy goes from one to the next, and then into the base."},
	  {x: 100, y: 300, w: 300, text: "Cool, now we can sequence! Try doing this on your own, but I'll put the order on the next slide if you get stuck."},
	  {x: 100, y: 300, w: 300, text: "Order: generator, harvester, smelter, pipe, first healer, second healer."},
	  {x: 50, y: 300, w: 400, text: "If you want, you can go to the scan menu to see the health of the base. Otherwise, that concludes this tutorial. See you in the next one!"}], 6);
  } else if (name == "the firing array") {
  	beginTutorialLevel(8, 8,
    [{item: "harvester", amount: 5}, {item: "generator", amount: 5}, {item: "pipe", amount: 3}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 8, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 8, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 2, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 3, y: 4, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 4, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 8, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 6, type: "firing array bp", variant: 0, direction: "up", player: 1},
	  {x: 3, y: 6, type: "jumper", variant: 0, direction: "right", player: 1},
	  {x: 7, y: 6, type: "jumper", variant: 0, direction: "left", player: 1}],
	  [],
	  [{x: 100, y: 300, w: 300, text: "Welcome to the firing array bp tutorial. Click me to progress!"},
    {x: 100, y: 300, w: 300, text: "This is a powerfull but hard to use piece, using stone to create chippers or alpha rays in front of itself.", indicator: {x: 298, y: 198, w: 30, h: 30, on: true}},
	{x: 50, y: 300, w: 400, text: "It can only be activated when its inventory is full of stone, in which case it consumes 1 stone to place attacking pieces in each of these tiles that is empty.", indicator: {x: 245, y: 172, w: 132, h: 32, on: true}},
	{x: 20, y: 300, w: 460, text: "If all tiles are empty, it consumes all stone and places all 5 turrets. The middle and edge tiles will be alpha rays, and the other 2 (where the rocks are) will be chippers, with each new piece having 2 stored energy.", indicator: {x: 245, y: 172, w: 132, h: 32, on: true}},
	{x: 20, y: 300, w: 460, text: "To begin, I have a bit of a challenge: set up 5 harvesters with generators, with all of them able to send their stone to the firing array. If you mess up, just go back to reset the tutorial."},
	{x: 100, y: 300, w: 300, text: "Once you've figured out how to do that, go ahead and send 4 of the 5 available stone to the firing array."},
	{x: 100, y: 300, w: 300, text: "Now that that's done, block off this tile (if you haven't already) with a pipe", indicator: {x: 247, y: 170, w: 34, h: 35, on: true}},
	{x: 50, y: 300, w: 400, text: "Next, do the same with this tile. Blocking these tiles prevents the firing array from placing turrets in places we don't want.", indicator: {x: 348, y: 172, w: 29, h: 29, on: true}},
	  {x: 100, y: 300, w: 300, text: "Now, you can activate the firing array. It should create 1 alpha ray in front of itself and consume 1 of its 4 stone."},
	  {x: 100, y: 300, w: 300, text: "Next, I'm gonna show you how to activate this ability multiple times per turn. First, fire the alpha ray that was just made."},
	  {x: 100, y: 300, w: 300, text: "Once you've done that, go to the delete menu (press X), and demolish the alpha ray we just made."},
	  {x: 100, y: 300, w: 300, text: "Doing this makes space for a second alpha ray. First, though, we must put another stone into the firing array."},
	  {x: 100, y: 300, w: 300, text: "Using your 5th stone setup that you've created, refill the firing array and activate it again."},
	  {x: 100, y: 300, w: 300, text: "That's the power of this piece! Usually, it will take much longer to get to this point, but I've sped things up for you :3"},
	  {x: 100, y: 300, w: 300, text: "With more planning and perhaps different pieces, you could link up even more stone and do this more times!"},
	  {x: 100, y: 300, w: 300, text: "This is as far as we're gonna get right now though. Nice job getting through this one, and I'll see you later."}], 6);
  } else if (name == "the devastator") {
  	beginTutorialLevel(10, 10,
    [{item: "devastator", amount: 1}, {item: "generator", amount: 5}, {item: "jumper", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 7, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "up", player: 2},
	  {x: 6, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "right", player: 2},
	  {x: 5, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "left", player: 2},
	  {x: 6, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "down", player: 2},
	  {x: 7, y: 10, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 10, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 5, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "up", player: 1},
	  {x: 6, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "right", player: 1},
	  {x: 5, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "left", player: 1},
	  {x: 6, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "down", player: 1},
	  {x: 5, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 2, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 9, y: 6, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 10, y: 7, type: "gold", variant: 0, direction: "up", player: "resource"}],
	  [],
	  [{x: 100, y: 325, w: 300, text: "Welcome to the devastator tutorial. Click me to progress!"},
	  {x: 100, y: 325, w: 300, text: "The devastator is a weapon that uses 5 energy to shoot a 3 damage piercing beam with a long range."},
	  {x: 100, y: 325, w: 200, text: "To begin, let's place it right here.", indicator: {x: 323, y: 223, w: 29, h: 28, on: true}},
	  {x: 50, y: 325, w: 400, text: "Next, try to use auto- outputting and your jumper to make all 5 generators get their energy to the devastator."},
	  {x: 50, y: 325, w: 400, text: "Once you've done that, go ahead and sequence the generators and the devastator. (remember, the jumper can only transport 1 item at a time!)"},
	  {x: 100, y: 325, w: 200, text: "Now, go ahead and fire the devastator!"},
	  {x: 70, y: 325, w: 360, text: "As you can see, it destroyed all of the rocks in its path. Also, because it hit 2 base pieces, it did 6 damage instead of just 3."},
	  {x: 70, y: 325, w: 360, text: "Anyways, that's the end of this tutorial. See you in the next one!"}], 8);
  } else if (name == "the cannon") {
  	beginTutorialLevel(10, 10,
    [{item: "cannon", amount: 1}, {item: "harvester", amount: 2}, {item: "generator", amount: 2}, {item: "pipe", amount: 2}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 7, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "up", player: 2},
	  {x: 6, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "right", player: 2},
	  {x: 5, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "left", player: 2},
	  {x: 6, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "down", player: 2},
	  {x: 7, y: 10, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 10, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 5, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "up", player: 1},
	  {x: 6, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "right", player: 1},
	  {x: 5, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "left", player: 1},
	  {x: 6, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "down", player: 1},
	  {x: 5, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 1, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 2, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 9, y: 6, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 10, y: 7, type: "gold", variant: 0, direction: "up", player: "resource"}],
	  [],
	  [{x: 100, y: 325, w: 300, text: "Welcome to the cannon tutorial. Click me to progress!"},
	  {x: 100, y: 325, w: 300, text: "The cannon is a weapon using stone or gold to fire a cannonball diagonally."},
	  {x: 50, y: 325, w: 400, text: "Shooting stone deals 2 damage, and shooting gold deals 3 damage. Also, cannons can be shot an unlimited amount of times per turn."},
	  {x: 100, y: 325, w: 300, text: "To start, place the cannon right here, pointing at the opponent's base.", indicator: {x: 373, y: 172, w: 29, h: 31, on: true}},
	  {x: 100, y: 325, w: 300, text: "Next, place a harvester here, facing the rock and outputting into the cannon.", indicator: {x: 348, y: 172, w: 30, h: 30, on: true}},
	  {x: 100, y: 325, w: 300, text: "After that, place another harvester here, facing the gold and outputting into the cannon as well.", indicator: {x: 373, y: 197, w: 29, h: 32, on: true}},
	  {x: 50, y: 325, w: 400, text: "Finally, place a generator next to each harvester and have the generators output into their respective harvesters."},
	  {x: 100, y: 325, w: 300, text: "Next, we can sequence both of the harvester setups to give the cannon the ammo it needs to fire."},
	  {x: 50, y: 275, w: 400, text: "Now, enter the scan menu and click on the cannon to fire it using the 'activate' button. You can switch from firing stone to gold using the 'change mode' button."},
	  {x: 50, y: 300, w: 400, text: "Nice! In an actual game, the base would have 10 health at this point so this wouldn't be a 1-shot, but this setup is still quite powerful."},
	  {x: 100, y: 325, w: 300, text: "Anyways, that's all for this tutorial. See you in the next one!"}], 8);
  } else if (name == "the drill m") {
  	beginTutorialLevel(10, 10,
    [{item: "drill m", amount: 3}, {item: "generator", amount: 6}, {item: "pipe", amount: 6}, {item: "alloy healer", amount: 2}, {item: "cannon", amount: 1}],
	  [{x: 4, y: 1, type: "p2 base", variant: 0, direction: "up", player: 2},
	  {x: 7, y: 1, type: "p2 base storage", variant: 0, direction: "up", player: 2},
	  {x: 5, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "up", player: 2},
	  {x: 6, y: 1, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "right", player: 2},
	  {x: 5, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "left", player: 2},
	  {x: 6, y: 2, type: "p2 base expansion", variant: {info: {x: 12, y: 4}, storage: {x: 15, y: 4}}, direction: "down", player: 2},
	  {x: 7, y: 10, type: "p1 base", variant: 0, direction: "up", player: 1},
	  {x: 4, y: 10, type: "p1 base storage", variant: 0, direction: "up", player: 1},
	  {x: 5, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "up", player: 1},
	  {x: 6, y: 9, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "right", player: 1},
	  {x: 5, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "left", player: 1},
	  {x: 6, y: 10, type: "p1 base expansion", variant: {info: {x: 15, y: 13}, storage: {x: 12, y: 13}}, direction: "down", player: 1},
	  {x: 5, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 5, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 5, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 6, y: 6, type: "rock", variant: 0, direction: "up", player: "resource"},
	  {x: 1, y: 7, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 2, y: 6, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 9, y: 5, type: "gold", variant: 0, direction: "up", player: "resource"},
	  {x: 10, y: 4, type: "gold", variant: 0, direction: "up", player: "resource"}],
	  [],
	  [{x: 100, y: 325, w: 300, text: "Welcome to the drill m tutorial. Click me to progress!"},
	  {x: 100, y: 325, w: 300, text: "The drill m is an upgrade of sorts to the drill s, with new and improved abilities."},
	  {x: 50, y: 325, w: 400, text: "The drill m has 3 modes: 1 stone & 1 gold, 3 stone, and 1 alloy. To mine these, it uses 2 energy."},
	  {x: 100, y: 325, w: 300, text: "To start, place a drill m here, with the batteries facing up and left.", indicator: {x: 247, y: 271, w: 32, h: 32, on: true}},
	  {x: 100, y: 325, w: 300, text: "For the drill m, energy must be inputted to the batteries and not the main body."},
	  {x: 50, y: 325, w: 400, text: "Now, place 2 generators to the left of both batteries, with each one outputting to their respective battery."},
	  {x: 20, y: 325, w: 460, text: "By default, the drill m mines 1 stone and 1 gold, which is what we want. To get it to base, place 2 pipes going from the drill m body to the base."},
	  {x: 100, y: 325, w: 300, text: "Now, you can activate this section. Make sure to first do generators, then drill body, then pipes."},
	  {x: 50, y: 325, w: 400, text: "Cool, Let's move onto the second mode now. Place another drill m here, with the batteries facing left and down.", indicator: {x: 273, y: 223, w: 31, h: 29, on: true}},
	  {x: 20, y: 325, w: 460, text: "Now, let's do the same thing and place 2 generators, this time having them be above and to the left of the leftmost battery (here). Remember to auto-out!", indicator: {x: 248, y: 222, w: 30, h: 30, on: true}},
	  {x: 50, y: 325, w: 400, text: "Next, place 2 alloy healers here, and make them output from one to the other, then to the base.", indicator: {x: 299, y: 249, w: 55, h: 28, on: true}},
	  {x: 75, y: 325, w: 350, text: "Finally, place a pipe here from the drill m body to the leftmost alloy healer.", indicator: {x: 298, y: 222, w: 30, h: 31, on: true}},
	  {x: 20, y: 325, w: 460, text: "As you may have guessed, we're gonna be using the alloy mode for this drill. Go to the scan menu and change the drill's mode to '1 alloy'."},
	  {x: 50, y: 325, w: 400, text: "Finally, we can sequence this system the same way we did before, only this time using the alloy healers to move the alloy."},
	  {x: 50, y: 325, w: 400, text: "Great! As you can see, the drill m can be used to enable alloy strategies later in the game if you didn't use the smelter."},
	  {x: 50, y: 325, w: 400, text: "Now, it's time for one last thing. To start, place a drill m here, with at least 1 battery facing down.", indicator: {x: 373, y: 223, w: 29, h: 29, on: true}},
	  {x: 100, y: 325, w: 300, text: "Next, place the cannon here, facing the opponent's base.", indicator: {x: 373, y: 171, w: 29, h: 32, on: true}},
	  {x: 100, y: 325, w: 300, text: "Now, power the drill m with 2 generators outputting into either battery."},
	  {x: 100, y: 325, w: 300, text: "Next, go to the scan menu and switch the drill m's mode to '3 stone'.", indicator: {x: 373, y: 223, w: 29, h: 29, on: true}},
	  {x: 100, y: 325, w: 300, text: "Now, sequence the system and I'll show a new method of bringing the stone to the cannon."},
	  {x: 100, y: 325, w: 300, text: "First, place a pipe connecting the drill m body to the cannon, and sequence it."},
	  {x: 100, y: 325, w: 300, text: "Next, delete the pipe and do the same thing 2 more times."},
	  {x: 100, y: 325, w: 300, text: "This strategy is quite wasteful, but is very useful for winning the game quickly."},
	  {x: 20, y: 325, w: 460, text: "One more thing before you go: the batteries have an independent health from the drill, meaning you can destroy them without harming the rest of the drill."},
	  {x: 100, y: 325, w: 300, text: "Anyways, that's all for now. See you later!"}], 8);
  }
}

var tutoIcon = function(x, y, icon) {
	ctx.font = (12 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillStyle = "rgb(150, 250, 200";
	ctx.fillRect((x * sf - (ctx.measureText(icon).width + 6 * sf) / 2), (y - 35) * sf, ctx.measureText(icon).width + 6 * sf, 15 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.fillText(icon, x * sf, (y - 25) * sf);
	ctx.fillStyle = "rgb(200, 200, 200)";
	ctx.fillRect((x - 15) * sf, (y - 15) * sf, 30 * sf, 30 * sf);
	drawIcon(icon, x, y);

  ctx.strokeStyle = "rgb(0, 0, 0)";
  ctx.lineWidth = 1 * sf;
	if (mouseInside((x - 15) * sf, (y - 15) * sf, 30 * sf, 30 * sf)) {
    ctx.lineWidth = 2 * sf;
    if (md) {
		  md = false;
		  tutoDepth = 1;
		  currentPage = icon;
    }
	}
  ctx.strokeRect((x - 15) * sf, (y - 15) * sf, 30 * sf, 30 * sf);
}

var beginTutorialLevel = function(bw, bh, inv, ps, special, ui, t) {
	p1.scrap = 40;
  currentTips = ui;
  whereAt = "playing";
  isMultiplayer = false;
	turn = t;
	if (turn >= 7) {
		var p1pipecost = [
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0],
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0],
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0], 
        [12, 10, 5, 2, 0, 0, 0, 0, 0, 0]];
        var p2pipecost = [
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12],
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12],
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12], 
        [0, 0, 0, 0, 0, 0, 2, 5, 10, 12]];
        var a = 5;
        var b = 8;
        var c = 10;
        var d = 16;
        var e = 20;
        var f = 28;
        var p1prodcost = [
        [f, e, d, c, b, a, 0, 0, 0, 0], 
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0],
        [f, e, d, c, b, a, 0, 0, 0, 0]]
        var p2prodcost = [
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f], 
        [0, 0, 0, 0, a, b, c, d, e, f]]
        var b = new platform(8, 3, bw, bh, "main", {tiles: {p1: {pipe: {cost: p1pipecost}, production: {cost: p1prodcost}}, p2: {pipe: {cost: p2pipecost}, production: {cost: p2prodcost}}}});
	} else {
		var b = new platform(8, 3, bw, bh, "main");
	}
  platforms = [b];
  for(var i = 0; i < ps.length; i++) {
    var p = new piece(ps[i].x + 8, ps[i].y + 3, ps[i].type, ps[i].variant, ps[i].direction, ps[i].player, "main");
    b.grid[ps[i].x - 1][ps[i].y - 1] = p;
  }

  for(var i = 0; i < special.length; i++) {
    if (special[i].type == "item") {
      if (b.grid[special[i].x - 1][special[i].y - 1]) {
        b.grid[special[i].x - 1][special[i].y - 1].inventory.push(special[i].value);
      }
    }
  }

  p1.items = inv;
}

var tutorial = function() {
	menuCycle += 1;
	ctx.fillStyle = "rgb(80, 0, 10)";
	ctx.fillRect(0, 0, 500 * sf, 500 * sf);
	
	var rad = 250 + Math.sin(menuCycle / 180) * 150;
	var r = rad * sf * Math.PI * 0.25;
	
	ctx.fillStyle = "rgb(10, 35, 80)";
	var o = 0;
	for(var i = 0; i < 4; i++) {
		ctx.beginPath();
		ctx.arc((250 + Math.cos(menuCycle / 60 + o) * rad) * sf, (250 + Math.sin(menuCycle / 60 + o) * rad) * sf, r, 0, Math.PI * 2, false);
		ctx.fill();
		o += Math.PI * 0.5;
	}
	
	ctx.fillStyle = "rgb(150, 130, 210)";
	ctx.font = (35 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Tutorials", 250 * sf, 50 * sf);
	
	
	
	//finish the arrows pls :3
	
	if (tutoDepth == 0) {
		var pages = Math.ceil(listOfPieces.length / 6);
    ctx.fillStyle = "rgb(130, 130, 130)";
	  ctx.fillRect(150 * sf, 100 * sf, 80 * sf, 50 * sf);
	  ctx.fillRect(285 * sf, 100 * sf, 80 * sf, 50 * sf);
	
	  ctx.fillStyle = "rgb(50, 50, 50)";
	  ctx.beginPath();
	  ctx.moveTo(225 * sf, 105 * sf);
	  ctx.lineTo(225 * sf, 145 * sf);
	  ctx.lineTo(155 * sf, 125 * sf);
	  ctx.fill();
	  ctx.beginPath();
	  ctx.moveTo(290 * sf, 105 * sf);
	  ctx.lineTo(290 * sf, 145 * sf);
	  ctx.lineTo(360 * sf, 125 * sf);
	  ctx.fill();

    ctx.strokeStyle = "rgb(200, 200, 200)";
    ctx.lineWidth = 2 * sf;
    if (mouseInside(150 * sf, 100 * sf, 80 * sf, 50 * sf)) {
      ctx.lineWidth = 4 * sf;
      if (md) {
        md = false;
        if (tutoPage > 0) {
          tutoPage --;
        } else {
          tutoPage = pages - 1;
        }
      }
    }
    ctx.strokeRect(150 * sf, 100 * sf, 80 * sf, 50 * sf);

    ctx.lineWidth = 2 * sf;
    if (mouseInside(285 * sf, 100 * sf, 80 * sf, 50 * sf)) {
      ctx.lineWidth = 4 * sf;
      if (md) {
        md = false;
        if (tutoPage < pages - 1) {
          tutoPage ++;
        } else {
          tutoPage = 0;
        }
      }
    }
    ctx.strokeRect(285 * sf, 100 * sf, 80 * sf, 50 * sf);


		if (tutoPage == pages - 1 && listOfPieces.length % 6 != 0) {
			for(var i = 0; i < listOfPieces.length % 6; i++) {
				if (i <= 2) {
					tutoIcon(125 + 133 * i, 200, listOfPieces[i + tutoPage * 6]);
				} else {
					tutoIcon(125 + 133 * (i - 3), 350, listOfPieces[i + tutoPage * 6]);
				}
			}
		} else {
			for(var i = 0; i < 6; i++) {
				if (i <= 2) {
					tutoIcon(125 + 133 * i, 200, listOfPieces[i + tutoPage * 6]);
				} else {
					tutoIcon(125 + 133 * (i - 3), 350, listOfPieces[i + tutoPage * 6]);
				}
			}
		}
	} else if (tutoDepth == 1) {
    var t = -1;
    for(var i = 0; i < tutos.length; i++) {
      if (tutos[i].type == currentPage) {
        t = i;
      }
    }
    if (t != -1) {
      for(var i = 0; i < tutos[t].tutos.length; i++) {
        ctx.fillStyle = "rgb(200, 200, 200)";
        ctx.font = (16 * sf) + "px Courier New";
        ctx.fillRect((250) * sf - (ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf) / 2, (190 + i * 60) * sf, ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf, 30  * sf);
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.textAlign = "center";
        ctx.fillText(tutos[t].tutos[i].name, (250) * sf, (209 + i * 60) * sf);

        ctx.strokeStyle = "rgb(0, 0, 0)";
        ctx.lineWidth = 1.5 * sf;
        if (mouseInside((250) * sf - (ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf) / 2, (190 + i * 60) * sf, ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf, 30  * sf)) {
          ctx.lineWidth = 3.5 * sf;
          if (md) {
            md = false;
            beginTuto(tutos[t].tutos[i].name);
          }
        }
        ctx.strokeRect((250) * sf - (ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf) / 2, (190 + i * 60) * sf, ctx.measureText(tutos[t].tutos[i].name).width + 8 * sf, 30  * sf);
      }
    }
  }
	
	ctx.fillStyle = "rgb(30, 80, 170)";
	ctx.fillRect(10 * sf, 10 * sf, 80 * sf, 40 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.font = (20 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Back", 50 * sf, 35 * sf);
	
	ctx.lineWidth = 2 * sf;
	if (mouseInside(10 * sf, 10 * sf, 80 * sf, 40 * sf)) {
		ctx.lineWidth = 4 * sf;
		if (md) {
			md = false;
			if (tutoDepth == 0) {
				queueTransition(90, "mainMenu");
				inTutorial = false;
			} else {
				tutoDepth --;
			}
		}
	}
	ctx.strokeStyle = "rgb(200, 200, 200)";
	ctx.strokeRect(10 * sf, 10 * sf, 80 * sf, 40 * sf);
}

var inTransition = false;
var transitionTime = 0;
var transitionStartTime = 0;
var transitionTrigger = 0;

var doTransition = function() {
	var halfProg = transitionStartTime / 2;
	var radius = 400;
	var dist = 650;
	if (transitionStartTime / transitionTime > 2) {
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.beginPath();
		ctx.arc((250 + dist - Math.sin((transitionTime / halfProg) * Math.PI * 0.5) * dist) * sf, (250) * sf, radius * sf, 0, Math.PI * 2, false);
		ctx.fill();
	} else {
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.beginPath();
		ctx.arc((250) * sf, (250 + Math.sin(((transitionTime - halfProg) / halfProg) * Math.PI * 0.5) * dist) * sf, radius * sf, 0, Math.PI * 2, false);
		ctx.fill();
	}
	transitionTime ++;
	if (transitionTime >= transitionStartTime) {
		transitionTime = 0;
		inTransition = false;
	}
	if (transitionTrigger) {
		if (transitionTime >= halfProg) {
			whereAt = transitionTrigger;
			transitionTrigger = 0;
		}
	}
};

var queueTransition = function(time, place) {
	inTransition = true;
	transitionTime = 0;
	transitionStartTime = time;
	transitionTrigger = place;
};

var docsButton = function() {
	ctx.fillStyle = "rgb(150, 150, 150)";
	ctx.fillRect(400 * sf, 5 * sf, 95 * sf, 20 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.textAlign = "left";
	ctx.font = (14 * sf) + "px Courier New";
	ctx.fillText("Go To Docs", 406 * sf, 18 * sf);
	
	ctx.strokeStyle = "rgb(255, 255, 255)";
	ctx.lineWidth = 1 * sf
	if (mouseInside(400 * sf, 5 * sf, 95 * sf, 20 * sf)) {
		ctx.lineWidth = 2 * sf;
		if (md) {
			md = false;
			window.open("https://docs.google.com/document/d/1W-MHDoLZ4EBkaUjrFo1OWKEsBgGrIqcslK9uijnhms8");
		}
	}
	ctx.strokeRect(400 * sf, 5 * sf, 95 * sf, 20 * sf)
};


var backgroundBalls = [];
var backgroundBall = function(x, y, mx, my, size, time) {
  this.x = x;
  this.y = y;
  this.mx = mx;
  this.my = my;
  this.size = size;
  this.time = time;




  this.canDie = false;
};




backgroundBall.prototype.lol = function() {
  this.time --;
  this.x += this.mx;
  this.y += this.my;
  var g = ctx.createRadialGradient(this.x * sf, this.y * sf, (this.size / 3.25) * sf, this.x * sf, this.y * sf, this.size * sf);
  g.addColorStop(0, "rgb(255, 255, 255)");
  g.addColorStop(0.5, "rgba(255, 255, 255, 0.2)")
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(this.x * sf, this.y * sf, this.size * sf, 0, Math.PI * 2, false);
  ctx.fill();




  if (this.time <= 0) {
    this.canDie = true;
  }
};




backgroundBall.prototype.die = function() {
  if (this.canDie) {
    backgroundBalls.splice(backgroundBalls.indexOf(this), 1)
  }
};




var backgroundSpark = function(x, y, mx, my, xMult, yMult, rotSpeed, size, time) {
  this.x = x;
  this.y = y;
  this.mx = mx;
  this.my = my;
  this.xMult = xMult;
  this.yMult = yMult;
  this.rotSpeed = rotSpeed;
  this.rot = 0;
  this.size = size;
  this.time = time;




  this.canDie = false;
};




backgroundSpark.prototype.lol = function() {
  this.x += this.mx;
  this.y += this.my;
  this.rot += this.rotSpeed;
  this.time --;




  if (ran(3) == 1) {
    ctx.fillStyle = "rgb(" + ran(255) + ", 0, 0)";
  } else if (ran(2) == 1) {
    ctx.fillStyle = "rgb(255, 255, 255)";
  } else {
    ctx.fillStyle = "rgb(0, 0, 0)";
  }
  ctx.fillRect(((this.x - (this.size / 2)) + Math.cos(this.rot) * this.xMult ) * sf, ((this.y - (this.size / 2)) + Math.sin(this.rot) * this.yMult) * sf, this.size * sf, this.size * sf);
  //:D (grin)




  if (this.time <= 0) {
    this.canDie = true;
  }
};




backgroundSpark.prototype.die = function() {
  if (this.canDie) {
    backgroundBalls.splice(backgroundBalls.indexOf(this), 1)
  }
};




var keyPresses = function() {
  if (directions.shift) {
    directions.shift = false;
    mode = "scan";
  }
  if (directions.z) {
    directions.z = false;
    mode = "sequencing";
  }
  if (directions.x) {
    directions.x = false;
    mode = "deleting";
  }
  if (directions.c) {
    directions.c = false;
    mode = "placing";
  }
  if (directions.a) {
    directions.a = false;
    mode = "rotation";
  }
  if (directions.s) {
    directions.s = false;
    mode = "shop";
  }
};

var messages = [];
var messageOffset = 0;
var currentMessage = "";

var chat = function() {
	var minOffset = messages.length * -20 + 120;
	if (directions.up && messageOffset > minOffset) {
		messageOffset -= 4;
	}
	var maxOffset = 0;
	if (directions.down && messageOffset < maxOffset) {
		messageOffset += 4;
	}
	
	ctx.fillStyle = "rgb(150, 150, 150)";
	ctx.fillRect(0, 300 * sf, 500 * sf, 200 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.textAlign = "left";
	ctx.font = (30 * sf) + "px Courier New";
	ctx.fillText("Chat:", 10 * sf, 330 * sf);
	ctx.font = (16 * sf) + "px Courier New";
	for (var i = messages.length - 1; i >= 0; i--) {
		var y = (440 - (messages.length - i - 1) * 20) - messageOffset;
		if (y > 340 && y < 460) {
			ctx.fillText(messages[i].player + "@" + messages[i].time + ": " + messages[i].msg, 20 * sf, y * sf);
		}
	}
	if (newKey) {
		currentMessage += newKey;
		newKey = false;
		messageOffset = 0;
	}
	ctx.fillStyle = "rgb(90, 90, 90)";
	ctx.fillRect(5 * sf, 465 * sf, 490 * sf, 30 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.fillText(currentMessage, 10 * sf, 480 * sf);
	
	if (sendMessage) {
		sendMessage = false;
		var now = new Date();
		send_message(gameId.gid, username, currentMessage);
		//messages.push({player: username, msg: currentMessage, time: now.getHours() + ":" + now.getMinutes() + ":" + now.getSeconds()});
		currentMessage = "";
	}
}




var bgbSpawnTime = 0;
var bgsSpawnTime = 0;
var backgroundType = "balls :3";
var wSunRot = -Math.PI / 4;




var sf;

var pulseTime = 0;
var isPulsing = false;
var isSplitting = false;
var splitTime = 0;

var gameId = "not found";
var lastMessageTimestamp = 1;

var send_message = async function(gid,uid,content) {
	const response = await fetch("/send_message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ "gid":gameId,"content":content, "uid":uid})
        });
const resJs = await response.json()
console.log(resJs)
}

var get_messages = async function(gid,timestamp){
  const response = await fetch ("/get_messages",{
      method:"POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "gid":gameId, "timestamp":timestamp})
  })
  const resJson = await response.json()
  console.log(resJson)
		
	for(var i = 0; i < resJson.length; i++) {
		if (resJson[i].timestamp >= lastMessageTimestamp) {
			lastMessageTimestamp = resJson[i].timestamp;
			messages.push({player: resJson[i].uid, msg: resJson[i].content, time: resJson[i].timestamp});
		}
	}

};

var send_action = async function(type, data) {
	const response = await fetch("/send_actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ "gid":gameId, "uid": username, "type":type, "data":data})
        });
const resJs = await response.json()
console.log(resJs)
};

var lastActionTimestamp = 1;

var get_actions = async function(gid,timestamp) {
  const response = await fetch ("/get_actions",{
      method:"POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "gid":gameId, "timestamp":timestamp})
  })
  const resJson = await response.json()
  console.log(resJson)
		
	for(var i = 0; i < resJson.length; i++) {
		if (resJson[i].timestamp >= lastActionTimestamp) {
			lastActionTimestamp = resJson[i].timestamp;
			handleAction(resJson[i]);
			console.log(resJson[i]);
		}
	}

};

var get_gid = async function(){
  const response = await fetch ("/get_gid")
  const resJson = await response.json()
  console.log(resJson)
  return resJson;

}
  
var get_gids = async function(){
  const response = await fetch ("/get_gids")
  const resJson = await response.json()
  console.log(resJson)
  return(resJson);
}

var set_status = async function(gid,status){
  const response = await fetch ("/set_gid_status",{
      method:"POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "gid":gid, "status":status})
  })
  const resJson = await response.json()
  console.log(resJson)
}

var add_player = async function(gid,uid){
  const response = await fetch ("/add_player",{
      method:"POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "gid":gid, "uid":uid})
  })
  const resJson = await response.json()
  console.log(resJson)
}

//remove player
var remove_player = async function(gid,uid){
  const response = await fetch ("/remove_player",{
      method:"POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ "gid":gid, "uid":uid})
  })
  const resJson = await response.json()
  console.log(resJson)
}


var handleAction = function(action) {
	if (mode == "eoting") {
		for(var i = currentAction; i < eotSequence.length; i++) {
			eotSequence[i].eot();
		}
		mode = "none";
	}
	if (action.uid != username) {
		if (action.type === "end turn") {
			endTurn();
		} else if (action.type === "spawn") {
			//{x: 9, y: 7, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"}
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1] = new piece(d.x, d.y, d.type, d.variant, d.direction, d.player, d.board);
			}
		} else if (action.type === "place") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1] = new piece(d.x, d.y, d.type, d.variant, d.direction, d.player, d.board);
			}
		} else if (action.type === "editAutoOut") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].autoOutConfig = d.newRot;
				p.platform.grid[p.x - 1][p.y - 1].isAutoOut = d.active;
			}
		} else if (action.type === "rotate") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].direction = d.newRot;
				
				if (p.platform.grid[p.x - 1][p.y - 1].hasSpecialRot != undefined) {
              		if (p.platform.grid[p.x - 1][p.y - 1].hasSpecialRot) {
              		  p.platform.grid[p.x - 1][p.y - 1].specialRot();
              		}
            	}
				if (p.platform.grid[p.x - 1][p.y - 1].flashValues != undefined) {
            		p.platform.grid[p.x - 1][p.y - 1].flashValues();
          		}
          	}
		} else if (action.type === "changeVariant") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].variant = d.newVariant;
				if (p.platform.grid[p.x - 1][p.y - 1].hasSpecialRot != undefined) {
              		if (p.platform.grid[p.x - 1][p.y - 1].hasSpecialRot) {
              		  p.platform.grid[p.x - 1][p.y - 1].specialRot();
              		}
            	}
				if (p.platform.grid[p.x - 1][p.y - 1].flashValues != undefined) {
            		p.platform.grid[p.x - 1][p.y - 1].flashValues();
          		}
			}
		} else if (action.type === "demolish") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].die();
			}
		} else if (action.type === "changeRepackaging") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].isRepackaging = d.isRepackaging;
			}
		} else if (action.type === "sequence") {
			var d = action.data;
			
			var tempSequence = [];
			for(var i = 0; i < d.sequence.length; i++) {
				console.log(d.sequence);
				var t = accessPoint(d.sequence[i].x, d.sequence[i].y);
				console.log(t);
				tempSequence.push(t);
			}
			
			mode = "eoting";
      		currentAction = 0;
      		eotSequence = tempSequence;
      		currentSequence = [];
		} else if (action.type === "changeMode") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].mode = d.newMode;
			}
		} else if (action.type === "changeTargeting") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].targets = d.newTargeting;
			}
		} else if (action.type === "activate") {
			console.log("huck")
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].action();
				p.platform.grid[p.x - 1][p.y - 1].isActivating = true;
				p.platform.grid[p.x - 1][p.y - 1].activationTime = 0;
			}
		} else if (action.type === "changeRouting") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].currentRouting = d.newRouting;
			}
		} else if (action.type === "setPlayer") {
			userPlayer = action.data;
			if (userPlayer == 1) {
				whereAt = "pack select";
			} else {
				whereAt = "waiting room";
			}
		} else if (action.type === "sellResource") {
			var d = action.data;
			var p = getCoordsOnPlatform(d.x, d.y);
			if (p) {
				p.platform.grid[p.x - 1][p.y - 1].inventory.splice(d.index, 1);
			}
		} else if (action.type === "makeProjectile") {
			var d = action.data;
			var p = new proj(d.x, d.y, d.dmg, d.type, d.player, d.level, d.other);
			projs.push(p);
		} else if (action.type === "setGameSettings") {
			var d = action.data;
			gameSettings = d;
			initialize();
			whereAt = "playing";
		} else if (action.type === "setTimerSettings") {
			var d = action.data;
			gameTimer = d;
		} else if (action.type === "movePiece") {
			var d = action.data;
			
			var originalPos = d.piecePos;
			
			var p = getCoordsOnPlatform(d.newPos.x, d.newPos.y);
			console.log(p)
			
			var pieceMoving = accessPoint(originalPos.x, originalPos.y, "main");
			
			pieceMoving.x = p.x + p.platform.x;
			pieceMoving.y = p.y + p.platform.y;
			
			p.platform.grid[p.x - 1][p.y - 1] = pieceMoving;
			
			if (pieceMoving.hasMovementUpdate) {
				pieceMoving.movementUpdate();
			}
			
			var p = getCoordsOnPlatform(originalPos.x, originalPos.y);
			p.platform.grid[p.x - 1][p.y - 1] = 0;
		}
	}
}

var matchStatus = "not connected";

var queueMatch = async function(isPrivate, isCreating, gid) {
	if (!isPrivate) {
		var data = await get_gids();
		console.log(data);
		for (var key in data) {
    		if (data.hasOwnProperty(key)) {
    		    if (data[key].status == "open" && data[key].players.length == 1) {
					connectToMatch(key);
					isDecider = false;
					return true;
				}
    		}
		}
		for (var key in data) {
    		if (data.hasOwnProperty(key)) {
    		    if (data[key].status == "open" && data[key].players.length == 0) {
					connectToMatch(key);
					isDecider = true;
					return true;
				}
   		 	}
		}
	} else if (!isCreating) {
		var data = await get_gids();
		for (var key in data) {
    		if (data.hasOwnProperty(key)) {
    		    if (data[key].status == "private" && key == gid) {
					connectToMatch(key);
					isDecider = false;
					return true;
				}
   		 	}
		}
		return false;
	}
	//making new gameid
	
	
	var newGid = await get_gid();
	newGid = await newGid;
	if (isPrivate) {
		alert("Your game id is: " + newGid.gid);
		set_status(newGid.gid, "private");
	} else {
		set_status(newGid.gid, "open");
	}
	connectToMatch(newGid.gid);
	isDecider = true;
	
};

var connectToMatch = function(gid) {
	add_player(gid, username);
	
	gameId = gid;
	
	matchStatus = "connecting";
}

setInterval(async function() {
	//runs if connected to the game
	if (gameId != "not found" && isMultiplayer) {
		get_messages(gameId, lastMessageTimestamp);
		//send_action("end turn", {content: "test"});
		get_actions(gameId, lastActionTimestamp);
	}
	//connection bs
	
	if (matchStatus == "connecting") {
		var matches = await get_gids();
		console.log(matches[gameId]);
		if (matches[gameId].players.length == 2) {
			isMultiplayer = true;
			matchStatus = "connected";
			if (isDecider) {
				var p = prompt("what player do you want to be?");
				if (p != null) {
					if (p == 2) {
						userPlayer = 2;
						send_action("setPlayer", 1);
					} else {
						userPlayer = 1;
						send_action("setPlayer", 2);
						whereAt = "pack select";
					}
				} else {
					userPlayer = 1;
					send_action("setPlayer", 2);
				}
			}
		}
	}
}, 500);

var blocks = [];
var block = function(x, y, w, h, text, textSize, requirements) {
	this.x = x;
	this.y = y;
	this.w = w;
	this.h = h;
	this.text = text;
	this.textSize = textSize;
	
	this.isActive = false;
	
	this.connections = [];
	
	for(var gilb = 0; gilb < requirements.length; gilb ++) {
		this.connections.push(blocks[requirements[gilb]]);
	}
	
	for(var gilb = 0; gilb < this.connections.length; gilb ++) {
		this.connections[gilb].children.push(this);
	}
	
	this.children = [];
	
	
	
	/*for(var gilb = 0; gilb < requirements.length; gilb ++) {
		for(var bilb = 0; bilb < blocks.length; bilb ++) {
			if (blocks[bilb].text === requirements[gilb]) {
				this.connections.push(blocks[bilb]);
				break;
			}
		}
	}*/
	
	this.enableAll = function() {
		for(var ag = 0; ag < this.connections.length; ag ++) {
			this.connections[ag].enableAll();
		}
		this.isActive = true;
	};
	
	this.disableAll = function() {
		for(var ag = 0; ag < this.children.length; ag ++) {
			this.children[ag].disableAll();
		}
		this.isActive = false;
	}
	
	this.draw = function(x, y) {
		x += this.x;
		y += this.y;
		
		if (this.isActive) {
			ctx.fillStyle = "rgb(100, 200, 100)";
		} else {
			ctx.fillStyle = "rgb(150, 150, 150)";
		}
		ctx.fillRect((x - this.w / 2) * sf, (y - this.h / 2) * sf, this.w * sf, this.h * sf);
		
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.font = (this.textSize * sf) + "px Courier New";
		ctx.textAlign = "center";
		
		
		var startOffset = (this.text.length - 1) * (this.textSize * -1.25 * 0.5) + this.textSize * 0.3;
		for(var gilb = 0; gilb < this.text.length; gilb ++) {
			ctx.fillText(this.text[gilb], x * sf, (y + startOffset + (this.textSize * 1.25 * gilb)) * sf);
		}
		
		if (mouseInside((x - this.w / 2) * sf, (y - this.h / 2) * sf, this.w * sf, this.h * sf)) {
			ctx.lineWidth = 1.5 * sf;
			ctx.strokeStyle = "rgb(255, 140, 20)";
			
			for(var gilb = 0; gilb < this.connections.length; gilb ++) {
				var c = this.connections[gilb];
				ctx.strokeRect((c.x - c.w * 0.5) * sf, (x.y - c.h * 0.5), c.w * sf, c.h * sf);
			}
			if (md) {
				md = false;
				var can = true;
				for(var gilb = 0; gilb < this.connections.length; gilb ++) {
					if (!this.connections.isActive) {
						can = false;
					}
				}
				if (this.isActive) {
					this.disableAll();
				} else {
					this.enableAll();
				}
			}
		}
	};
	
	this.description = function(x, y) {
		x += this.x;
		y += this.y;
		
		if (mouseInside((x - this.w / 2) * sf, (y - this.h / 2) * sf, this.w * sf, this.h * sf)) {
			if (directions.ctrl) {
				var w = 200;
				var x = mx / sf - w / 2;
				
				var t = "";
				for(var gilb = 0; gilb < this.text.length; gilb ++) {
					if (gilb) {
						t += " ";
					}
					t += this.text[gilb];
				}
				
				var words = false;
				
				for(var gilb = 0; gilb < blockDescriptions.length; gilb ++) {
					if (blockDescriptions[gilb].name === t) {
						words = blockDescriptions[gilb].description.split(" ");
					}
				}
				
				if (words) {
					var text = [""];
					ctx.font = "16px Courier New";
					for(var j = 0; j < words.length; j++) {
						if (ctx.measureText(text[text.length - 1] + words[j] + " ").width < w + 3) {
							text[text.length - 1] += words[j] + " ";
						} else {
							text.push(words[j] + " ");
						}
					}
					
					var h = text.length * 20 + 5;
					var y = my / sf - h - 10;
					
					if (x < 5) {
						x = 5;
					} 
					if (x > 495 - w) {
						x = 495 - w;
					}
					
					if (y < 5) {
						y = 5;
					}
					
					ctx.fillStyle = "rgb(100, 150, 180)";
					ctx.fillRect(x * sf, y * sf, w * sf, h * sf);
					
					ctx.fillStyle = "rgb(0, 0, 0)";
					ctx.font = (16 * sf) + "px Courier New";
					ctx.textAlign = "left";
					
					for(var j = 0; j < text.length; j++) {
						ctx.fillText(text[j], (x + 6) * sf, (y + 14 + 20 * j) * sf);
					}
				}
			}
			
			for(var gilb = 0; gilb < this.connections.length; gilb ++) {
				var c = this.connections[gilb];
				ctx.strokeRect((c.x - c.w * 0.5) * sf, (x.y - c.h * 0.5), c.w * sf, c.h * sf);
			}
		}
	};
};

var lines = [];
var line = function(positions, size, color, type) {
	this.positions = positions;
	this.size = size;
	this.color = color;
	this.type = type;
	
	this.draw = function(x, y) {
		ctx.lineWidth = this.size * sf;
		ctx.strokeStyle = this.color;
		
		if (this.type == "solid") {
			ctx.beginPath();
			for(var gilb = 0; gilb < this.positions.length; gilb ++) {
				if (gilb == 0) {
					ctx.moveTo(this.positions[gilb].x * sf, this.positions[gilb].y * sf);
				} else {
					ctx.lineTo(this.positions[gilb].x * sf, this.positions[gilb].y * sf);
				}
			}
			ctx.stroke();
		}
	}
};

var blockPreset = [{x: 250, y: 455, w: 200, h: 50, text: ["Base Pack"], textSize: 25, connections: []}, {x: 220, y: 395, w: 20, h: 20, text: ["1"], textSize: 15, connections: [0]}, {x: 280, y: 395, w: 20, h: 20, text: ["2"], textSize: 15, connections: [1]}, {x: 250, y: 350, w: 20, h: 20, text: ["3"], textSize: 15, connections: [2]}, {x: 175, y: 350, w: 40, h: 40, text: ["Late", "Game", "Pack"], textSize: 11, connections: [3]}, {x: 220, y: 285, w: 40, h: 40, text: ["Alloy", "Pack"], textSize: 12, connections: [3]}, {x: 220, y: 225, w: 40, h: 40, text: ["Glass", "Pack"], textSize: 13, connections: [5]}, {x: 280, y: 285, w: 40, h: 40, text: ["Wood", "Pack"], textSize: 13, connections: [3]}, {x: 75, y: 350, w: 120, h: 20, text: ["Force Converter"], textSize: 12, connections: [4]}, {x: 75, y: 325, w: 90, h: 20, text: ["Perfect"], textSize: 13, connections: [4]}, {x: 75, y: 375, w: 100, h: 20, text: ["Jailbreak"], textSize: 13, connections: [4]}, {x: 130, y: 280, w: 90, h: 20, text: ["Artillery"], textSize: 12, connections: [4, 5]}, {x: 130, y: 220, w: 90, h: 20, text: ["Refractor"], textSize: 12, connections: [6, 4]}, {x: 350, y: 330, w: 80, h: 20, text: ["Bonus 1"], textSize: 14, connections: [3]}, {x: 350, y: 370, w: 80, h: 20, text: ["Bonus 2"], textSize: 14, connections: [3]}];
var linePreset = [{positions: [{x: 250 , y: 430}, {x: 250 , y: 415}, {x: 220 , y: 415}, {x: 220 , y: 405}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 230 , y: 395}, {x: 270 , y: 395}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 280 , y: 385}, {x: 280 , y: 375}, {x: 250 , y: 375}, {x: 250 , y: 360}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 250 , y: 340}, {x: 250 , y: 325}, {x: 280 , y: 325}, {x: 280 , y: 305}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 250 , y: 325}, {x: 220 , y: 325}, {x: 220 , y: 305}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 240 , y: 350}, {x: 195 , y: 350}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 220 , y: 265}, {x: 220 , y: 245}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 155 , y: 350}, {x: 135 , y: 350}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 145 , y: 350}, {x: 145 , y: 325}, {x: 120 , y: 325}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 145 , y: 350}, {x: 145 , y: 375}, {x: 125 , y: 375}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 175 , y: 330}, {x: 175 , y: 305}, {x: 130 , y: 305}, {x: 130 , y: 290}, {x: 130 , y: 290}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 200 , y: 285}, {x: 190 , y: 285}, {x: 190 , y: 280}, {x: 175 , y: 280}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 200 , y: 225}, {x: 190 , y: 225}, {x: 190 , y: 220}, {x: 175 , y: 220}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 130 , y: 305}, {x: 70 , y: 305}, {x: 70 , y: 250}, {x: 130 , y: 250}, {x: 130 , y: 230}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 260 , y: 350}, {x: 290 , y: 350}, {x: 290 , y: 330}, {x: 310 , y: 330}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}, {positions: [{x: 260 , y: 350}, {x: 290 , y: 350}, {x: 290 , y: 370}, {x: 310 , y: 370}], size: 2, color: "rgb(0, 0, 0)", type: "solid"}];

var blockDescriptions = [{name: "Base Pack", description: "pieces: pipe, chest, harvester, generator, chipper"},
	{name: "1", description: "pieces: drill s, appraiser. adds gold spawn on turn 3."},
	{name: "2", description: "pieces: alpha ray, piercer"},
	{name: "3", description: "pieces: passive healer, jumper"},
	{name: "Bonus 1", description: "pieces: firing array bp, mosquito. adds combat base starting option."},
	{name: "Bonus 2", description: "pieces: pillar, director. adds pillar swap and early logistics starting options."},
	{name: "Alloy Pack", description: "pieces: smelter. adds generator swap starting option."},
	{name: "Glass Pack", description: "pieces: sand gatherer"},
	{name: "Wood Pack", description: "pieces: woodcutter, polluter"},
	{name: "Late Game Pack", description: "pieces: drill m, devastator, cannon. adds board expansion on turn 7."},
	{name: "Perfect", description: "pieces: perfect"},
	{name: "Force Converter", description: "pieces: force converter"},
	{name: "Jailbreak", description: "pieces: jailbreak"},
	{name: "Artillery", description: "pieces: artillery"},
	{name: "Refractor", description: "pieces: refractor"}];

for(var i = 0; i < blockPreset.length; i++) {
	var b = blockPreset[i];
	blocks.push(new block(b.x, b.y, b.w, b.h, b.text, b.textSize, b.connections));
}

for(var i = 0; i < linePreset.length; i++) {
	var l = linePreset[i];
	lines.push(new line(l.positions, l.size, l.color, l.type));
}

var packSelectOffsetX = 0;
var packSelectOffsetY = 0;

var gameSettings;

var gameTimer = {
	hasGameTimer: false,
	currentTime: 0,
	timePerRound: 20,
	timeChangePerRound: 0,
	minTime: 0,
	maxTime: 0,
	hasMaxTime: false,
	carriesOver: false,
	p1SavedTime: 0,
	p2SavedTime: 0
};

var inTimerSettings = false;

//made of {type: "toggle, slider, dropdown", text: string, value: pointer to attribute of timerSettings, 
//(slider only) minValue: num, maxValue: num, 
//(dropdown only) options: [strings], currentOption: 0, dropdownOpen: boolean}
//time numbers are in seconds!
var timerUi = [
	{type: "toggle", text: "Use Timer", value: gameTimer.hasGameTimer},
	{type: "slider", text: "Time Per Turn", value: gameTimer.timePerRound, minValue: 10, maxValue: 300},
	{type: "toggle", text: "Time Carries Over", value: gameTimer.carriesOver},
	{type: "slider", text: "Change Per Turn", value: gameTimer.timeChangePerRound, minValue: -30, maxValue: 30},
	{type: "slider", text: "Minimum Time", value: gameTimer.minTime, minValue: 8, maxValue: 60},
	{type: "toggle", text: "Has Maximum Time", value: gameTimer.hasMaxTime},
	{type: "slider", text: "Maximum Time", value: gameTimer.maxTime, minValue: 60, maxValue: 300},]

var packSelect = function() {
	ctx.fillStyle = "rgb(200, 200, 200)";
	ctx.fillRect(0, 0, 500 * sf, 500 * sf);
	
	//drawing blocks and lines
	
	for(var i = 0; i < lines.length; i++) {
		lines[i].draw(packSelectOffsetX, packSelectOffsetY);
	}
	
	for(var i = 0; i < blocks.length; i++) {
		blocks[i].draw(packSelectOffsetX, packSelectOffsetY);
	}
	
	for(var i = 0; i < blocks.length; i++) {
		blocks[i].description(packSelectOffsetX, packSelectOffsetY);
	}
	
	//timer stuff
	ctx.fillStyle = "rgb(120, 180, 255)";
	ctx.fillRect(245 * sf, 30 * sf, 250 * sf, 20 * sf);
	
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.font = (14 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Timer Settings", 370 * sf, 43 * sf);
	
	ctx.strokeStyle = "rgb(0, 0, 0)";
	ctx.lineWidth = 1 * sf;
	if (mouseInside(245 * sf, 30 * sf, 250 * sf, 20 * sf)) {
		ctx.lineWidth = 2 * sf;
		if (md) {
			md = false;
			if (inTimerSettings) {
				inTimerSettings = false;
			} else {
				inTimerSettings = true;
			}
		}
	}
	ctx.strokeRect(245 * sf, 30 * sf, 250 * sf, 20 * sf);
	
	if (inTimerSettings) {
		ctx.fillStyle = "rgb(140, 200, 230)";
		ctx.fillRect(245 * sf, 55 * sf, 250 * sf, 200 * sf);
		
		for(var i = 0; i < timerUi.length; i++) {
			var oy = 60 + i * 22;
			ctx.fillStyle = "rgb(0, 0, 0)";
			ctx.font = (13 * sf) + "px Courier New";
			ctx.textAlign = "left";
			ctx.fillText(timerUi[i].text, 255 * sf, (oy + 10) * sf);
			if (timerUi[i].type === "toggle") {
				var ox = ctx.measureText(timerUi[i].text).width / sf + 270;
				if (timerUi[i].value) {
					ctx.fillStyle = "rgb(120, 230, 210)";
				} else {
					ctx.fillStyle = "rgb(200, 160, 100)";
				}
				ctx.fillRect(ox * sf, oy * sf, 35 * sf, 15 * sf);
				ctx.fillStyle = "rgb(0, 0, 0)";
				if (timerUi[i].value) {
					ctx.fillRect((ox + 22) * sf, (oy + 2) * sf, 11 * sf, 11 * sf);
				} else {
					ctx.fillRect((ox + 2) * sf, (oy + 2) * sf, 11 * sf, 11 * sf);
				}
				ctx.strokeStyle = "rgb(40, 120, 190)";
				ctx.lineWidth = 1 * sf;
				if (mouseInside(ox * sf, oy * sf, 35 * sf, 15 * sf)) {
					ctx.lineWidth = 2 * sf;
					if (md) {
						md = false;
						if (timerUi[i].value) {
							timerUi[i].value = false;
						} else {
							timerUi[i].value = true;
						}
					}
				}
				ctx.strokeRect(ox * sf, oy * sf, 35 * sf, 15 * sf);
			} else if (timerUi[i].type === "slider") {
				oy -= 2;
				var ox = ctx.measureText(timerUi[i].text).width / sf + 250;
				var w = 495 - ox;
				var uiW = 110;
				
				if (w >= uiW) {
					//var nox = ox + ((w - uiW)/ 2);
					var nox = 485 - uiW;
					var changed = false;
					//-20
					ctx.fillStyle = "rgb(90, 60, 35)";
					ctx.fillRect((nox + 2) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 2) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value -= 20;
						}
					}
					ctx.strokeRect((nox + 2) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					//-5
					ctx.fillStyle = "rgb(150, 90, 55)";
					ctx.fillRect((nox + 12) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 12) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value -= 5;
						}
					}
					ctx.strokeRect((nox + 12) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					//-1
					ctx.fillStyle = "rgb(200, 120, 75)";
					ctx.fillRect((nox + 22) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 22) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value -= 1;
						}
					}
					ctx.strokeRect((nox + 22) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					//display
					ctx.fillStyle = "rgb(0, 0, 0)";
					ctx.fillRect((nox + 35) * sf, (oy + 2) * sf, 40 * sf, 14 * sf);
					ctx.fillStyle = "rgb(0, 220, 0)";
					ctx.font = (13 * sf) + "px Courier New";
					ctx.textAlign = "center";
					ctx.fillText(timerUi[i].value, (nox + 55) * sf, (oy + 13) * sf);
					
					//+1
					ctx.fillStyle = "rgb(90, 200, 115)";
					ctx.fillRect((nox + 80) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 80) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value += 1;
						}
					}
					ctx.strokeRect((nox + 80) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					//+5
					ctx.fillStyle = "rgb(60, 140, 75)";
					ctx.fillRect((nox + 90) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 90) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value += 5;
						}
					}
					ctx.strokeRect((nox + 90) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					//+20
					ctx.fillStyle = "rgb(30, 110, 45)";
					ctx.fillRect((nox + 100) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					ctx.strokeStyle = "rgb(0, 0, 0)";
					ctx.lineWidth = 1 * sf;
					if (mouseInside((nox + 100) * sf, (oy + 5) * sf, 8 * sf, 8 * sf)) {
						ctx.lineWidth = 2 * sf;
						if (md) {
							md = false;
							changed = true;
							timerUi[i].value += 20;
						}
					}
					ctx.strokeRect((nox + 100) * sf, (oy + 5) * sf, 8 * sf, 8 * sf);
					
					
					if (changed) {
						if (timerUi[i].value < timerUi[i].minValue) {
							timerUi[i].value = timerUi[i].minValue;
						}
						if (timerUi[i].value > timerUi[i].maxValue) {
							timerUi[i].value = timerUi[i].maxValue;
						}
					}
				}
			}
		}
	}
	
	//readying stuff
	ctx.fillStyle = "rgb(50, 180, 60)";
	ctx.fillRect(360 * sf, 430 * sf, 130 * sf, 50 * sf);
	
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.font = (28 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Ready", 425 * sf, 462 * sf);
	
	ctx.strokeStyle = "rgb(0, 0, 0)";
	ctx.lineWidth = 1 * sf;
	if (mouseInside(360 * sf, 430 * sf, 130 * sf, 50 * sf)) {
		ctx.lineWidth = 2.5 * sf;
		if (md) {
			console.log("holy fuck");
			md = false;
			
			gameSettings = {
				tier1Econ: [],
				tier1Weapon: [],
				hasMosquito: false,
				hasAppraiser: false,
				tier1AutoUnlocks: {
					passiveHealer: false,
					jumper: false,
					polluter: false,
					alloyHealer: false,
					firingArrayBp: false,
					sandGatherer: false,
					pillar: false,
					director: false
				},
				
				hasGoldSpawn: false,
				
				tier2Econ: [],
				tier2Weapon: [],
				tier2AutoUnlocks: {
					perfect: false,
					jailbreak: false
				},
				
				hasBoardExpansion: false,
				
				hasStartingOptions: false,
				startingOptions: {
					smelterSwap: false,
					combatSwap: false,
					earlyLogistics: false,
					pillarSwap: false
				}
			};
			
			for(var i = 0; i < blocks.length; i++) {
				if (blocks[i].isActive) {
					var t = "";
					for(var j = 0; j < blocks[i].text.length; j++) {
						if (j) {
							t += " ";
						}
						t += blocks[i].text[j];
					}
					
					if (t === "Base Pack") {
						
					} else if (t === "1") {
						gameSettings.tier1Econ.push("drill s");
						gameSettings.hasAppraiser = true;
						gameSettings.hasGoldSpawn = true;
					} else if (t === "2") {
						gameSettings.tier1Weapon.push("piercer");
						gameSettings.tier1Weapon.push("alpha ray");
					} else if (t === "3") {
						gameSettings.tier1AutoUnlocks.jumper = true;
						gameSettings.tier1AutoUnlocks.passiveHealer = true;
					} else if (t === "Bonus 1") {
						gameSettings.hasMosquito = true;
						gameSettings.tier1AutoUnlocks.firingArrayBp = true;
						gameSettings.startingOptions.combatSwap = true;
						gameSettings.hasStartingOptions = true;
					} else if (t === "Bonus 2") {
						gameSettings.tier1AutoUnlocks.director = true;
						gameSettings.tier1AutoUnlocks.pillar = true;
						gameSettings.startingOptions.pillarSwap = true;
						gameSettings.startingOptions.earlyLogistics = true;
						gameSettings.hasStartingOptions = true;
					} else if (t === "Alloy Pack") {
						gameSettings.tier1Econ.push("smelter")
						gameSettings.tier1AutoUnlocks.alloyHealer = true;
						gameSettings.startingOptions.smelterSwap = true;
						gameSettings.hasStartingOptions = true;
					} else if (t === "Wood Pack") {
						gameSettings.tier1Econ.push("woodcutter")
						gameSettings.tier1AutoUnlocks.polluter = true;
					} else if (t === "Glass Pack") {
						gameSettings.tier1AutoUnlocks.sandGatherer = true;
					} else if (t === "Late Game Pack") {
						gameSettings.hasBoardExpansion = true;
						gameSettings.tier2Econ.push("drill m");
						gameSettings.tier2Weapon.push("devastator");
						gameSettings.tier2Weapon.push("cannon");
					} else if (t === "Perfect") {
						gameSettings.tier2AutoUnlocks.perfect = true;
					} else if (t === "Force Converter") {
						gameSettings.tier2Econ.push("force converter");
					} else if (t === "Jailbreak") {
						gameSettings.tier2AutoUnlocks.jailbreak = true;
					} else if (t === "Artillery") {
						gameSettings.tier2Weapon.push("artillery");
					} else if (t === "Refractor") {
						gameSettings.tier2Econ.push("refractor");
					}
				}
			}
			
			gameTimer = {
				hasGameTimer: false,
				currentTime: 0,
				timePerRound: 20,
				timeChangePerRound: 0,
				minTime: 0,
				maxTime: 0,
				hasMaxTime: false,
				carriesOver: false,
				p1SavedTime: 0,
				p2SavedTime: 0
			};
			
			for(var i = 0; i < timerUi.length; i++) {
				var t = timerUi[i];
				if (t.text === "Use Timer") {
					gameTimer.hasGameTimer = t.value;
				} else if (t.text === "Time Per Turn") {
					gameTimer.timePerRound = t.value;
				} else if (t.text === "Time Carries Over") {
					gameTimer.carriesOver = t.value;
				} else if (t.text === "Change Per Turn") {
					gameTimer.timeChangePerRound = t.value;
				} else if (t.text === "Minimum Time") {
					gameTimer.minTime = t.value;
				} else if (t.text === "Has Maximum Time") {
					gameTimer.hasMaxTime = t.value;
				} else if (t.text === "Maximum Time") {
					gameTimer.maxTime = t.value;
				}
			}
			
			gameTimer.currentTime = gameTimer.timePerRound;
			
			if (isMultiplayer) {
				send_action("setTimerSettings", gameTimer);
			}
			
			initialize();
			queueTransition(120, "playing");
			
		}
	}
	ctx.strokeRect(360 * sf, 430 * sf, 130 * sf, 50 * sf)
};

var drawTimer = function() {
	gameTimer.currentTime -= 1/60 * dt;
	if (gameTimer.currentTime <= 0) {
		if (!isMultiplayer) {
			endTurn();
		} else {
			if (userPlayer == activePlayer) {
				send_action("endTurn", {});
			}
		}
	}
	var xo = 420;
	var yo = 35;
	ctx.fillStyle = "rgb(20, 120, 140)";
	ctx.fillRect((xo - 5) * sf, (yo - 5) * sf, 80 * sf, 28 * sf);
	ctx.fillStyle = "rgb(30, 30, 30)";
	ctx.fillRect(xo * sf, yo * sf, 15 * sf, 3 * sf);
	ctx.fillRect(xo * sf, (yo + 15) * sf, 15 * sf, 3 * sf);
	ctx.beginPath();
	ctx.arc((xo + 7.5) * sf, (yo + 3) * sf, 6 * sf, 0, Math.PI, false);
	ctx.fill();
	ctx.beginPath();
	ctx.arc((xo + 7.5) * sf, (yo + 15) * sf, 6 * sf, 0, Math.PI, true);
	ctx.fill();
	
	if (gameTimer.currentTime < 30) {
		ctx.fillStyle = "rgb(255, 90, 120)";
	} else {
		ctx.fillStyle = "rgb(255, 255, 255)";
	}
	ctx.font = (18 * sf) + "px Courier New";
	ctx.textAlign = "center";
	var timerText = Math.floor(gameTimer.currentTime / 60) + ":" + Math.floor(gameTimer.currentTime % 60);
	if (gameTimer.currentTime % 60 < 10) {
		timerText = Math.floor(gameTimer.currentTime / 60) + ":0" + Math.floor(gameTimer.currentTime % 60);
	}
	
	ctx.fillText(timerText, (xo + 45) * sf, (yo + 14) * sf);
};

var auras = [];

var dt = 1;
var lastTime = Date.now();

var loop = function() {
  screenWidth = window.innerWidth
	screenHeight = window.innerHeight
	
	margin = screenHeight / 18
	
	var size = screenHeight - margin * 2;
	
	if (screenWidth < screenHeight) {
		margin = screenWidth / 18
		
		size = screenWidth - margin * 2
	}
	
	
	canvas.width = size
	canvas.height = size
	
	
	sf = size / 500
	if (deselectedLastFrame && !md) {
		deselectedLastFrame = false;
	}
	
	var dt = (Date.now() - lastTime) / (1000 / 60)
		
	lastTime = Date.now();
	
	//sound
	musicHandler.handleMusic();
	
if (whereAt == "mainMenu") {
	mainMenu();
} else if (whereAt == "tutorial") {
	tutorial();
} else if (whereAt == "pack select") {
	packSelect();
} else if (whereAt == "playing") {
	
	if (hasEndedGame) {
		hasEndedGame = false;
		endGame(winningPlayer);
	}
  if (backgroundType == "balls :3") {
    ctx.fillStyle = "rgb(5, 10, 20)";
    ctx.fillRect(0, 0, 500 * sf, 400 * sf)




    if (bgbSpawnTime <= 0) {
      bgbSpawnTime = 5 + ran(5);
      if (ran(50) == 1) {
        backgroundBalls.push(new backgroundBall(650, ran(450) - 50, -1.5 + rand(0.5), 0.5 - rand(0.5), 100 + ran(30), 1000))
      } else {
        backgroundBalls.push(new backgroundBall(550, ran(450) - 50, -3 + rand(1), 1 - rand(1), 5 + ran(20), 350))
      }
    }
    bgbSpawnTime --;
  } else if (backgroundType === "WRATH") {
    ctx.fillStyle = "rgb(180, 0, 0)";
    ctx.fillRect(0, 0, 500 * sf, 400 * sf)




    var g = ctx.createRadialGradient((250 + Math.cos(wSunRot) * 200 - 5 + ran(10)) * sf, (175 + Math.sin(wSunRot) * 100 - 5 + ran(10)) * sf, 40 * sf, (250 + Math.cos(wSunRot) * 200 - 5 + ran(10)) * sf, (175 + Math.sin(wSunRot) * 100 - 5 + ran(10)) * sf, 100 * sf);
    g.addColorStop(0, "rgb(30, 0, 0)");
    g.addColorStop(0.4, "rgba(220, 0, 0, 0.6)");
    g.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc((250 + Math.cos(wSunRot) * 200) * sf, (175 + Math.sin(wSunRot) * 100) * sf, 100 * sf, 0, Math.PI * 2, false);
    ctx.fill();




    wSunRot -= Math.PI / 720;








    if (bgsSpawnTime <= 0) {
      bgsSpawnTime = 2 + ran(2);
      backgroundBalls.push(new backgroundSpark(ran(400) + 50, -50, rand(2) - 1, 2 + rand(1.5), 10 + rand(80), 6 + rand(50), -0.1 + rand(0.2), 5 + rand(2), 350));
    }
    bgsSpawnTime --;




  }
  for(var i = 0; i < backgroundBalls.length; i++) {
    backgroundBalls[i].lol();
  }




  for(var i = 0; i < backgroundBalls.length; i++) {
    backgroundBalls[i].die();
  }




  keyPresses();




  for(var i = 0; i < 5; i++) {
    ctx.fillStyle = "rgba(160, 140, 200, " + i * 0.2 + ")"
    ctx.fillRect(0, (350 + i * 10) * sf, 500 * sf, 10 * sf);
  }




	ctx.fillStyle = "rgb(160, 140, 200)"
  ctx.fillRect(0, 400 * sf, 500 * sf, 200 * sf)




  /*ctx.fillStyle = "rgb(50, 25, 0)"
  ctx.fillRect(125, 125, 250, 250)
  var checker = 0
  for(var i = 0; i < grid.length; i++) {
  	checker ++
  	for(var j = 0; j < grid[0].length; j++) {
   		checker ++
      var cvalue = checker % 2 * 150
    	ctx.fillStyle = "rgb(" + (cvalue + 60) + ", " + (cvalue - 20) + ", " + (cvalue - 40) + ")"
      ctx.fillRect(150 + i * 25, 150 + j * 25, 25, 25)
      var index = accessPoint(i + 1, j + 1)
      if (index) {
      	index.draw()
      }
    }
  }*/




  for(var i = 0; i < platforms.length; i++) {
    platforms[i].render()
    globalRRot += Math.PI * 0.01;
  }
  
  for(var i = 0; i < auras.length; i++) {
 	ctx.fillStyle = auras[i].fillColor;
	ctx.beginPath();
	for(var j = 0; j < auras[i].points.length; j++) {
		if (j == 0) {
			ctx.moveTo(auras[i].points[j].x * sf, auras[i].points[j].y * sf);
		} else {
			ctx.lineTo(auras[i].points[j].x * sf, auras[i].points[j].y * sf);
		}
	}
	ctx.fill();
	
	ctx.strokeStyle = auras[i].strokeColor;
	ctx.lineWidth = auras[i].lineWidth * sf;
	ctx.beginPath();
	for(var j = 0; j < auras[i].points.length; j++) {
		if (j == 0) {
			ctx.moveTo(auras[i].points[j].x * sf, auras[i].points[j].y * sf);
		} else {
			ctx.lineTo(auras[i].points[j].x * sf, auras[i].points[j].y * sf);
		}
	}
	ctx.lineTo(auras[i].points[0].x * sf, auras[i].points[0].y * sf);
	ctx.stroke();
  }
  auras = [];
  
  //pulsing/isSplitting

  if (isPulsing) {
    pulseTime += Math.PI / 60;
    ctx.strokeStyle = "rgba(0, 70, 0, " + (0.65 + Math.sin(pulseTime) * 0.35) + ")";
    ctx.lineWidth = 2.5 * sf;
    var l = 11.75;
    var o = 11.75;
    var m = 200;
    var xo = (12 * 25);
    var yo = (3 * 25);

    //vert

    for(var i = 0; i < Math.ceil(m / (l + o)); i++) {
      ctx.beginPath();
      ctx.moveTo(xo * sf, yo * sf);
      ctx.lineTo(xo * sf, (yo + l) * sf);
      ctx.stroke();
      yo += (l + o);
    }

    var xo = (8 * 25);
    var yo = (7 * 25);

    //horiz

    for(var i = 0; i < Math.ceil(m / (l + o)); i++) {
      ctx.beginPath();
      ctx.moveTo(xo * sf, yo * sf);
      ctx.lineTo((xo + l) * sf, yo * sf);
      ctx.stroke();
      xo += (l + o);
    }
  }

  ///////////////////////////////////

  if (isSplitting) {
    if (splitTime < 180) {
      splitTime ++;

      if (splitTime < 50) {
        ctx.fillStyle = "rgba(0, 0, 0, " + (splitTime / 50) + ")";
      } else if (splitTime < 100) {
        ctx.fillStyle = "rgb(0, 0, 0)";
      } else {
        ctx.fillStyle = "rgba(0, 0, 0, " + (1 - (splitTime - 100) / 80) + ")";
      }
      var o = 0;

      if (splitTime < 30) {
        o = 25;
      } else if (splitTime < 100) {
        o = (1 - (splitTime - 30) / 70) * 25;
      }

      ctx.fillRect(275 * sf, (37.5 + o) * sf, 50 * sf, (275 - o * 2) * sf);
      ctx.fillRect((162.5 + o) * sf, 150 * sf, (112.5 - o) * sf, 50 * sf);
      ctx.fillRect(325 * sf, 150 * sf, (112.5 - o) * sf, 50 * sf);
      
      if (splitTime == 30) {
        var main = platforms[0];

        var tl = new platform(8, 3, 4, 4, "main", {anim: true, animStart: {x: 8, y: 3}, animEnd: {x: 7, y: 2}, animTime: 70, sides: {up: true, down: false, left: true, right: false}});
        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            tl.grid[i][j] = main.grid[i][j];
          }
        }
		for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            tl.sand[i][j] = main.sand[i][j];
          }
        }

        var tr = new platform(12, 3, 4, 4, "main", {anim: true, animStart: {x: 12, y: 3}, animEnd: {x: 13, y: 2}, animTime: 70, sides: {up: true, down: false, left: false, right: true}});
        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            tr.grid[i][j] = main.grid[i + 4][j];
          }
        }
		for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            tr.sand[i][j] = main.sand[i + 4][j];
          }
        }

        var bl = new platform(8, 7, 4, 4, "main", {anim: true, animStart: {x: 8, y: 7}, animEnd: {x: 7, y: 8}, animTime: 70, sides: {up: false, down: true, left: true, right: false}});
        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            bl.grid[i][j] = main.grid[i][j + 4];
          }
        }
		for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            bl.sand[i][j] = main.sand[i][j + 4];
          }
        }

        var br = new platform(12, 7, 4, 4, "main", {anim: true, animStart: {x: 12, y: 7}, animEnd: {x: 13, y: 8}, animTime: 70, sides: {up: false, down: true, left: false, right: true}});
        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            br.grid[i][j] = main.grid[i + 4][j + 4];
          }
        }
		for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            br.sand[i][j] = main.sand[i + 4][j + 4];
          }
        }

        platforms.push(tl);
        platforms.push(tr);
        platforms.push(bl);
        platforms.push(br);
      }

      if (splitTime == 106) {
        var main = platforms[0];
        var np = new platform(7, 2, 10, 10, "main", {
		costMaps: [
			{name: "production", tiles: [20, 16, 10, 8, 5, 2, 0, 0, 0, 0]},
			{name: "logistics", tiles: [16, 10, 8, 5, 2, 0, 0, 0, 0, 0]},
			{name: "expensive", tiles: [70, 57, 45, 34, 22, 12, 6, 0, 0, 0, 0]}], 
		banMaps: [
			{name: "standard", tiles: [{x: 3, y: 1}, {x: 4, y: 2}, {x: 5, y: 3}, {x: 6, y: 3}, {x: 7, y: 2}, {x: 8, y: 1}]},
			{name: "restrictive", tiles: [{x: 3, y: 1}, {x: 4, y: 2}, {x: 5, y: 3}, {x: 6, y: 3}, {x: 7, y: 2}, {x: 8, y: 1}, {x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 2}, {x: 4, y: 3}, {x: 7, y: 3}, {x: 8, y: 2}, {x: 9, y: 1}, {x: 10, y: 1}, {x: 2, y: 2}, {x: 9, y: 2}]},
			{name: "heavily restrictive", tiles: [{x: 3, y: 1}, {x: 4, y: 2}, {x: 5, y: 3}, {x: 6, y: 3}, {x: 7, y: 2}, {x: 8, y: 1}, {x: 1, y: 1}, {x: 2, y: 1}, {x: 3, y: 2}, {x: 4, y: 3}, {x: 9, y: 3}, {x: 9, y: 2}, {x: 9, y: 1}, {x: 10, y: 1}, {x: 1, y: 2}, {x: 2, y: 3}, {x: 3, y: 3}, {x: 4, y: 4}, {x: 5, y: 4}, {x: 6, y: 4}, {x: 7, y: 4}, {x: 8, y: 4}, {x: 8, y: 2}, {x: 10, y: 2}, {x: 2, y: 2}, {x: 7, y: 3}, {x: 8, y: 3}, {x: 3, y: 4}]}]});
        
		if (isMultiplayer) {
			if (userPlayer == 1) {
				np.grid[4][8] = new piece(12, 11, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "up", 1, "main");
        		np.grid[5][8] = new piece(13, 11, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "right", 1, "main");
        		np.grid[4][9] = new piece(12, 12, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "left", 1, "main");
        		np.grid[5][9] = new piece(13, 12, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "down", 1, "main");
				
				send_action("spawn", {x: 12, y: 11, type: "p1 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "up", player: 1, board: "main"});
				send_action("spawn", {x: 13, y: 11, type: "p1 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "right", player: 1, board: "main"});
				send_action("spawn", {x: 12, y: 12, type: "p1 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "left", player: 1, board: "main"});
				send_action("spawn", {x: 13, y: 12, type: "p1 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "down", player: 1, board: "main"});

        		np.grid[4][0] = new piece(12, 3, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "up", 2, "main");
        		np.grid[5][0] = new piece(13, 3, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "right", 2, "main");
        		np.grid[4][1] = new piece(12, 4, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "left", 2, "main");
        		np.grid[5][1] = new piece(13, 4, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "down", 2, "main");
				
				send_action("spawn", {x: 12, y: 3, type: "p2 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "up", player: 2, board: "main"});
				send_action("spawn", {x: 13, y: 3, type: "p2 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "right", player: 2, board: "main"});
				send_action("spawn", {x: 12, y: 4, type: "p2 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "left", player: 2, board: "main"});
				send_action("spawn", {x: 13, y: 4, type: "p2 base expansion", variant: {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, direction: "down", player: 2, board: "main"});

        		np.grid[4][4] = new piece(12, 7, "rock", 0, 0, "resource", "main");
        		np.grid[4][5] = new piece(12, 8, "rock", 0, 0, "resource", "main");
        		np.grid[5][4] = new piece(13, 7, "rock", 0, 0, "resource", "main");
        		np.grid[5][5] = new piece(13, 8, "rock", 0, 0, "resource", "main");
				
				send_action("spawn", {x: 12, y: 7, type: "rock", variant: 0, direction: 0, player: "resource", board: "main"});
				send_action("spawn", {x: 12, y: 8, type: "rock", variant: 0, direction: 0, player: "resource", board: "main"});
				send_action("spawn", {x: 13, y: 7, type: "rock", variant: 0, direction: 0, player: "resource", board: "main"});
				send_action("spawn", {x: 13, y: 8, type: "rock", variant: 0, direction: 0, player: "resource", board: "main"});
			}
		} else {
			np.grid[4][8] = new piece(12, 11, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "up", 1, "main");
        	np.grid[5][8] = new piece(13, 11, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "right", 1, "main");
        	np.grid[4][9] = new piece(12, 12, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "left", 1, "main");
        	np.grid[5][9] = new piece(13, 12, "p1 base expansion", {info: {x: 14, y: 12}, storage: {x: 11, y: 12}}, "down", 1, "main");

        	np.grid[4][0] = new piece(12, 3, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "up", 2, "main");
        	np.grid[5][0] = new piece(13, 3, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "right", 2, "main");
        	np.grid[4][1] = new piece(12, 4, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "left", 2, "main");
        	np.grid[5][1] = new piece(13, 4, "p2 base expansion", {info: {x: 11, y: 3}, storage: {x: 14, y: 3}}, "down", 2, "main");

        	np.grid[4][4] = new piece(12, 7, "rock", 0, 0, "resource", "main");
        	np.grid[4][5] = new piece(12, 8, "rock", 0, 0, "resource", "main");
        	np.grid[5][4] = new piece(13, 7, "rock", 0, 0, "resource", "main");
        	np.grid[5][5] = new piece(13, 8, "rock", 0, 0, "resource", "main");
		}
		if (isMultiplayer) {
			if (userPlayer == 1) {
				if (ran(2) == 0) {
          			np.grid[1][4] = new piece(9, 7, "gold", 1, "up", "resource", "main");
          			np.grid[8][5] = new piece(16, 8, "gold", 1, "up", "resource", "main");
					
					send_action("spawn", {x: 9, y: 7, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
					send_action("spawn", {x: 16, y: 8, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
        		} else {
          			np.grid[1][5] = new piece(9, 8, "gold", 1, "up", "resource", "main");
          			np.grid[8][4] = new piece(16, 7, "gold", 1, "up", "resource", "main");
					
					send_action("spawn", {x: 9, y: 8, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
					send_action("spawn", {x: 16, y: 7, type: "gold", variant: 1, direction: "up", player: "resource", board: "main"});
        		}
			}
		} else {
        	if (ran(2) == 0) {
        	  np.grid[1][4] = new piece(9, 7, "gold", 1, "up", "resource", "main");
        	  np.grid[8][5] = new piece(16, 8, "gold", 1, "up", "resource", "main");
        	} else {
        	  np.grid[1][5] = new piece(9, 8, "gold", 1, "up", "resource", "main");
       		  np.grid[8][4] = new piece(16, 7, "gold", 1, "up", "resource", "main");
        	}
		}

        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            main.grid[i][j].x --;
            main.grid[i][j].y --;
            np.grid[i][j] = main.grid[i][j];
          }
        }

        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            main.grid[i + 4][j].x ++;
            main.grid[i + 4][j].y --;
            np.grid[i + 6][j] = main.grid[i + 4][j];
          }
        }

        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            main.grid[i + 4][j + 4].x ++;
            main.grid[i + 4][j + 4].y ++;
            np.grid[i + 6][j + 6] = main.grid[i + 4][j + 4];
          }
        }

        for(var i = 0; i < 4; i++) {
          for(var j = 0; j < 4; j++) {
            main.grid[i][j + 4].x --;
            main.grid[i][j + 4].y ++;
            np.grid[i][j + 6] = main.grid[i][j + 4];
          }
        }
        platforms = [np];

        for(var i = 0; i < np.grid.length; i++) {
          for(var j = 0; j < np.grid[i].length; j++) {
            var t = np.grid[i][j];
            if (t) {
              if (t.hasMovementUpdate) {
                t.movementUpdate();
              }
            }
          }
        }

        var t = accessPoint(14, 12, "main");
        if (t) {
          if (t.type == "p1 base") {
            t.health += 5;
          } else {
          console.log(t.type);
        }
        } else {
          console.log(t);
        }

        var t = accessPoint(11, 3, "main");
        if (t) {
          if (t.type == "p2 base") {
            t.health += 5;
          } else {
          console.log(t.type);
        }
        } else {
          console.log(t);
        }
      }
    } else {
      isSplitting = false;

    }

  }

  ///////////////////////////////////
  
  //drawing particles :3
  for(var i = 0; i < particles.length; i++) {
    particles[i].lol();
  }

  for(var i = 0; i < particles.length; i++) {
    particles[i].die();
  }

  for(var i = 0; i < projs.length; i++) {
    projs[i].draw();
  }
  
  
  
  if (userPlayer == activePlayer || !isMultiplayer) {
  
  if (mode == "placing") {
  	place_phase();
    playerStats();
  } else if (mode == "scan") {
  	scan();
    playerStats();
  } else if (mode == "sequencing") {
    sequencing();
    playerStats();
  } else if (mode == "shop") {
    shop();
    playerStats();
  } else if (mode == "rotation") {
    rotation();
  } else if (mode == "deleting") {
    deleting();
  } else if (mode == "eoting") {
    drawSequence();
  } else if (mode == "moving") {
  	moving();
  } else if (mode == "none") {
    playerStats();
    //place button
  	ctx.fillStyle = "rgb(40, 70, 70)"
    ctx.fillRect(400 * sf, 460 * sf, 90 * sf, 30 * sf)
    ctx.font = (18 * sf) + "px Courier New"
    ctx.fillStyle = "rgb(100, 200, 200)"
    ctx.textAlign = "center"
    ctx.fillText("Place", 445 * sf, 480 * sf)
    ctx.strokeStyle = "rgb(0, 0, 0)"
    ctx.lineWidth = 1 * sf;
    if (mouseInside(400 * sf, 460 * sf, 90 * sf, 30 * sf)) {
    	ctx.lineWidth = 3 * sf;
      if (md) {
      	md = false;
        mode = "placing";
      }
    }
    ctx.strokeRect(400 * sf, 460 * sf, 90 * sf, 30 * sf)
    
    //magnifying glass button
    ctx.fillStyle = "rgb(220, 220, 220)";
    ctx.fillRect(360 * sf, 460 * sf, 30 * sf, 30 * sf);
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 3 * sf;
    ctx.beginPath();
    ctx.arc(370 * sf, 470 * sf, 7 * sf, Math.PI / 4, Math.PI * 2 + Math.PI / 4, false);
    ctx.lineTo(387 * sf, 487 * sf);
    ctx.stroke();
    ctx.fillStyle = "rgba(100, 200, 255, 0.6)";
    ctx.beginPath();
    ctx.arc(370 * sf, 470 * sf, 6 * sf, 0, Math.PI * 2, false);
    ctx.fill();
    ctx.lineWidth = 1 * sf;
    if (mouseInside(360 * sf, 460 * sf, 30 * sf, 30 * sf)) {
		ctx.lineWidth = 3 * sf;
		
      if (md) {
      	md = false;
        mode = "scan"
      }
    }
    ctx.strokeRect(360 * sf, 460 * sf, 30 * sf, 30 * sf);




    ctx.fillStyle = "rgb(0, 200, 0)";
    ctx.fillRect(320 * sf, 460 * sf, 30 * sf, 30 * sf);
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 5 * sf;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(344 * sf, 466 * sf);
    ctx.lineTo(332 * sf, 484 * sf);
    ctx.lineTo(326 * sf, 476 * sf);
    ctx.stroke();
    ctx.lineJoin = "miter"
    
    ctx.lineWidth = 1 * sf;
    if (mouseInside(320 * sf, 460 * sf, 30 * sf, 30 * sf)) {
      ctx.lineWidth = 3 * sf;
      if (md) {
        mode = "sequencing";
      }
    }
    ctx.strokeRect(320 * sf, 460 * sf, 30 * sf, 30 * sf);




    //shop button
    ctx.fillStyle = "rgb(120, 0, 0)";
    ctx.fillRect(400 * sf, 420 * sf, 90 * sf, 30 * sf)
    ctx.fillStyle = "rgb(240, 50, 30)";
    ctx.font = (20 * sf) + "px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("Shop", 445 * sf, 440 * sf);
    ctx.strokeStyle = "rgb(40, 0, 0)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(400 * sf, 420 * sf, 90 * sf, 30 * sf)) {
      ctx.lineWidth = 3 * sf;
      if (md) {
        md = false;
        mode = "shop";
      }
    }
    ctx.strokeRect(400 * sf, 420 * sf, 90 * sf, 30 * sf);




    //rotate button (unlockable)
    ctx.fillStyle = "rgb(120, 20, 160)";
    ctx.fillRect(360 * sf, 420 * sf, 30 * sf, 30 * sf)
    ctx.strokeStyle = "rgb(0, 0, 0)";
    ctx.lineWidth = 2 * sf;
    ctx.beginPath();
    ctx.arc(375 * sf, 435 * sf, 10 * sf, Math.PI * 0.25, Math.PI * 1.75, false);
    ctx.stroke();
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.beginPath();
    ctx.moveTo((375 + Math.cos(Math.PI * 1.75) * 13) * sf, (435 + Math.sin(Math.PI * 1.75) * 13) * sf);
    ctx.lineTo((375 + Math.cos(Math.PI * 1.75) * 6) * sf, (435 + Math.sin(Math.PI * 1.75) * 6) * sf);
    ctx.lineTo((375 + Math.cos(Math.PI * 1.92) * 10) * sf, (435 + Math.sin(Math.PI * 1.92) * 10) * sf);
    ctx.fill();
    ctx.strokeStyle = "rgb(40, 0, 60)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(360 * sf, 420 * sf, 30 * sf, 30 * sf)) {
      ctx.lineWidth = 3 * sf;
      if (md) {
        md = false;
        mode = "rotation";
      }
    }
    ctx.strokeRect(360 * sf, 420 * sf, 30 * sf, 30 * sf);




    //delete button (unlockable)
    ctx.fillStyle = "rgb(80, 20, 5)";
    ctx.fillRect(320 * sf, 420 * sf, 30 * sf, 30 * sf)
    ctx.strokeStyle = "rgb(200, 50, 60)";
    ctx.lineWidth = 4 * sf;
    ctx.beginPath();
    ctx.moveTo(325 * sf, 425 * sf);
    ctx.lineTo(345 * sf, 445 * sf);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(325 * sf, 445 * sf);
    ctx.lineTo(345 * sf, 425 * sf);
    ctx.stroke();
    ctx.strokeStyle = "rgb(40, 0, 60)";
    ctx.lineWidth = 1 * sf;
    if (mouseInside(320 * sf, 420 * sf, 30 * sf, 30 * sf)) {
      ctx.lineWidth = 3 * sf;
      if (md) {
        md = false;
        mode = "deleting";
      }
    }
    ctx.strokeRect(320 * sf, 420 * sf, 30 * sf, 30 * sf);

    //end turn btton :D
    ctx.fillStyle = "rgb(180, 90, 5)";
    ctx.fillRect(160 * sf, 425 * sf, 150 * sf, 60 * sf);
    ctx.fillStyle = "rgb(0, 0, 0)";
    ctx.font = (30 * sf) + "px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("End Turn", 235 * sf, 464 * sf);
    ctx.strokeStyle = "rgb(90, 45, 2.5)";
    ctx.lineWidth = 2 * sf;
    if (mouseInside(160 * sf, 425 * sf, 150 * sf, 60 * sf)) {
      ctx.lineWidth = 4 * sf;
      if (md) {
        md = false;
        endTurn();
		if (isMultiplayer) {
			send_action("end turn");
		}
        for(var i = 0; i < 20; i++) {
          backgroundBalls.push(new backgroundBall(i * 25 + 12.5, 500, rand(2) - 1, -5 + rand(1), 20 + ran(7), 300))
        }
      }
    }
    ctx.strokeRect(160 * sf, 425 * sf, 150 * sf, 60 * sf);
	
	//tooltips
	
	if (mouseInside(400 * sf, 460 * sf, 90 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(445 * sf - (ctx.measureText("Place").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Place").width + 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Place", 445 * sf, 448 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(445 * sf - (ctx.measureText("Place").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Place").width + 6 * sf, 18 * sf);
	}
	
	if (mouseInside(360 * sf, 460 * sf, 30 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(375 * sf - (ctx.measureText("Scan").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Scan").width + 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Scan", 375 * sf, 448 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(375 * sf - (ctx.measureText("Scan").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Scan").width + 6 * sf, 18 * sf);
	}
	
	if (mouseInside(320 * sf, 460 * sf, 30 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(335 * sf - (ctx.measureText("Sequencing").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Sequencing").width + 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Sequencing", 335 * sf, 448 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(335 * sf - (ctx.measureText("Sequencing").width + 6 * sf) * 0.5, 435 * sf, ctx.measureText("Sequencing").width + 6 * sf, 18 * sf);
	}
	
	if (mouseInside(400 * sf, 420 * sf, 90 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(445 * sf - (ctx.measureText("Shop").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Shop").width + 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Shop", 445 * sf, 408 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(445 * sf - (ctx.measureText("Shop").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Shop").width + 6 * sf, 18 * sf);
	}
	
	if (mouseInside(360 * sf, 420 * sf, 30 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(375 * sf - (ctx.measureText("Rotate").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Rotate").width + 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Rotate", 375 * sf, 408 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(375 * sf - (ctx.measureText("Rotate").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Rotate").width + 6 * sf, 18 * sf);
	}
	
	if (mouseInside(320 * sf, 420 * sf, 30 * sf, 30 * sf)) {
    	ctx.fillStyle = "rgb(200, 210, 130)";
		ctx.font = (15 * sf) + "px Courier New";
		ctx.fillRect(335 * sf - (ctx.measureText("Delete").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Delete").width 
+ 6 * sf, 18 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.textAlign = "center";
		ctx.fillText("Delete", 335 * sf, 408 * sf);
		ctx.lineWidth = 1 * sf;
		ctx.strokeStyle = "rgb(0, 0, 0)";
		ctx.strokeRect(335 * sf - (ctx.measureText("Delete").width + 6 * sf) * 0.5, 395 * sf, ctx.measureText("Delete").width + 6 * sf, 18 * sf);
	}
	



  }
  if (activePlayer == 1) {
    var p = p1;
  } else {
    var p = p2;
  }
  if (isPicking && !isSplitting) {
	if (turn == 1) {
		showStartingOptions();
	} else {
		ctx.fillStyle = "rgba(100, 100, 100, 0.4)";
		ctx.fillRect(0, 0, 500 * sf, 500 * sf);
		ctx.fillStyle = "rgb(0, 0, 0)";
		ctx.font = (40 * sf) + "px Courier new";
		ctx.textAlign = "center";
		ctx.fillText("Pick:", 250 * sf, 100 * sf);
		for(var i = 0; i < pickOptions.length; i++) {
		  ctx.fillStyle = "rgb(200, 200, 200)";
		  ctx.fillRect(200 * sf, (200 + i * 50) * sf, 100 * sf, 30 * sf);
		  ctx.font = (18 * sf) + "px Courier New";
		  ctx.fillStyle = "rgb(0, 0, 0)";
		  ctx.fillText(pickOptions[i], 250 * sf, (219 + i * 50) * sf);
		  ctx.strokeStyle = "rgb(0, 0, 0)";
		  ctx.lineWidth = 1 * sf;
		  if (mouseInside(200 * sf, (200 + i * 50) * sf, 100 * sf, 30 * sf)) {
		    ctx.lineWidth = 2 * sf;
			
			if (!directions.ctrl) {
				selectedType = pickOptions[i];
			}
			
		    if (md) {
		      md = false;
		      isPicking = false;
		      p.shopPool.push(pickOptions[i]);
		      pickOptionsPointer = removeAllFromArray(pickOptionsPointer, pickOptions[i]);
		    }
		  }
		  ctx.strokeRect(200 * sf, (200 + i * 50) * sf, 100 * sf, 30 * sf);
		}
		if (!directions.ctrl && md) {
			md = false;
		}
	}
  }
  } else if (mode == "eoting") {
    drawSequence();
  }
  
  if (directions.ctrl) {
	showPieceStats();
  } else {
  	pieceStatsTime = 0;
  }
  
  //overs

  if (inTutorial) {
    tutoUi();
  }
  
  if (chatToggle) {
  	chat();
  }
  
  if (inTutorial) {
  	ctx.fillStyle = "rgb(30, 80, 170)";
	ctx.fillRect(200 * sf, 10 * sf, 80 * sf, 40 * sf);
	ctx.fillStyle = "rgb(0, 0, 0)";
	ctx.font = (20 * sf) + "px Courier New";
	ctx.textAlign = "center";
	ctx.fillText("Back", 240 * sf, 35 * sf);
	
	ctx.lineWidth = 2 * sf;
	if (mouseInside(200 * sf, 10 * sf, 80 * sf, 40 * sf)) {
		ctx.lineWidth = 4 * sf;
		if (md) {
			md = false;
			queueTransition(90, "tutorial");
		}
	}
	ctx.strokeStyle = "rgb(200, 200, 200)";
	ctx.strokeRect(200 * sf, 10 * sf, 80 * sf, 40 * sf);
  }
  
}


docsButton();

if (whereAt == "playing") {
	if (gameTimer.hasGameTimer) {
		drawTimer();
	}
}

if (inTransition) {
	doTransition();
}

ctx.fillStyle = "rgb(255, 255, 255)";
ctx.font = (20 * sf) + "px Courier New";
ctx.textAlign = "left";
ctx.fillText("X: " + Math.round(mx / sf) + ", Y: " + Math.round(my / sf), 12 * sf, 30 * sf);

if (planted) {
	ctx.fillText("W: " + Math.round((mx - plant.x) / sf) + ", H: " + Math.round((my - plant.y) / sf), 12 * sf, 55 * sf);
	ctx.strokeStyle = "rgb(255, 255, 255)";
	ctx.lineWidth = 2 * sf;
	ctx.strokeRect(plant.x, plant.y, mx - plant.x, my - plant.y);
}



  
  
  
  
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)