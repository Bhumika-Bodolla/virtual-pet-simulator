/* ======================================================
                 VIRTUAL PET – FINAL JS
        Coins only from actions (Option C)
====================================================== */

// ---------- Default State ----------
const DEFAULT = {
  hunger: 60,
  happiness: 60,
  energy: 70,
  health: 100,
  coins: 10,
  inventory: {
    'food_small': 1,
    'toy_ball': 0,
    'bed_soft': 0,
    'food_feast': 0
  },
  sleeping: false
};

let state = loadState();

/* ======================================================
                SAVE + LOAD STATE
====================================================== */
function saveState() {
  localStorage.setItem('pet_state_v1', JSON.stringify(state));
}

function loadState() {
  try {
    const raw = localStorage.getItem('pet_state_v1');
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT));

    const parsed = JSON.parse(raw);
    return Object.assign(JSON.parse(JSON.stringify(DEFAULT)), parsed);
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT));
  }
}

function clamp(v) {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/* ======================================================
                     TOAST MESSAGES
====================================================== */
function toast(msg) {
  const c = document.getElementById('notifications');
  if (!c) return;

  const box = document.createElement('div');
  box.className = "toast";
  box.innerText = msg;

  c.prepend(box);

  setTimeout(() => box.style.opacity = "0", 2500);
  setTimeout(() => box.remove(), 3200);
}

/* ======================================================
                     UPDATE UI
====================================================== */
function updateUI() {
  const hungerBar = document.getElementById('hunger-bar');
  const happinessBar = document.getElementById('happiness-bar');
  const energyBar = document.getElementById('energy-bar');
  const healthBar = document.getElementById('health-bar');

  // If we are on shop/index page → skip UI bars
  if (!hungerBar || !happinessBar || !energyBar || !healthBar) {
    saveState();
    return;
  }

  hungerBar.style.width = state.hunger + "%";
  happinessBar.style.width = state.happiness + "%";
  energyBar.style.width = state.energy + "%";
  healthBar.style.width = state.health + "%";

  const setNum = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.innerText = val;
  };

  setNum("hunger-num", state.hunger);
  setNum("happiness-num", state.happiness);
  setNum("energy-num", state.energy);
  setNum("health-num", state.health);
  setNum("coins", Math.floor(state.coins));

  // PET IMAGE
  const petImg = document.getElementById("pet-img");
  const petState = document.getElementById("pet-state");

 // PET IMAGE + ANIMATIONS
if (petImg && petState) {
  petImg.className = "";  // reset animations

  if (state.sleeping) {
    petImg.src = "pet-sleep.jpeg";
    petImg.classList.add("pet-sleep-anim");
    petState.innerText = "😴 Sleeping";
  }
  else if (state.hunger < 25) {
    petImg.src = "https://tse1.mm.bing.net/th/id/OIP.kEv6ex-shlqaWD6Vfn2A3gHaEo?w=720&h=450&rs=1&pid=ImgDetMain&o=7&rm=3";
    petImg.classList.add("pet-sad-anim");
    petState.innerText = "😢 Hungry";
  }
  else if (state.health < 30) {
    petImg.src = "https://i.pinimg.com/originals/43/80/78/4380784afa202902567396349d2a6c01.jpg";
    petImg.classList.add("pet-sad-anim");
    petState.innerText = "⚠️ Critical Health";
  }
  else if (state.happiness > 85) {
    petImg.src = "pet-happy.jpeg";
    petImg.classList.add("pet-happy-anim");
    petState.innerText = "🤩 Super Happy";
  }
  else {
    petImg.src = "https://i.imgur.com/2yaf2wb.png";
    petImg.classList.add("pet-happy-anim");
    petState.innerText = "😊 Happy";
  }
}


  // Inventory
  const inv = document.getElementById("inventory-list");
  if (inv) {
    inv.innerHTML = "";
    for (const [key, count] of Object.entries(state.inventory)) {
      inv.appendChild(makeInvItemNode(key, count));
    }
  }

  saveState();
}

/* ======================================================
              INVENTORY ITEM NODE
====================================================== */
function makeInvItemNode(key, count) {
  const def = itemDefinitions[key];
  const box = document.createElement("div");
  box.className = "inv-item";

  box.innerHTML = `
    <img src="${def.img}">
    <div><strong>${def.title}</strong><br><small>${count}x</small></div>
    <div>
      <button onclick="useItem('${key}')">Use</button>
      <button onclick="dropItem('${key}')">Drop</button>
    </div>
  `;
  return box;
}

function dropItem(key) {
  if (state.inventory[key] > 0) {
    state.inventory[key]--;
    toast("Dropped one item");
    updateUI();
  }
}

/* ======================================================
             ITEM DEFINITIONS
====================================================== */
const itemDefinitions = {
  'food_small': {
    title: "Food Pack",
    img: "https://tse4.mm.bing.net/th/id/OIP.l_5TUyv_CgOF2lYxoqIUqQHaEl?rs=1",
    cost: 10,
    apply: () => {
      state.hunger = clamp(state.hunger + 25);
      toast("+25 Hunger");
    }
  },

  'toy_ball': {
    title: "Ball Toy",
    img: "https://m.media-amazon.com/images/I/51cJDwGMm8L.jpg",
    cost: 12,
    apply: () => {
      state.happiness = clamp(state.happiness + 20);
      toast("+20 Happiness");
    }
  },

  'bed_soft': {
    title: "Soft Bed",
    img: "https://tse3.mm.bing.net/th/id/OIP.3zyMvuahpWxPYQ_kLLcjJAHaHa?w=800",
    cost: 20,
    apply: () => {
      state.energy = clamp(state.energy + 30);
      toast("+30 Energy");
    }
  },

  'food_feast': {
    title: "Feast Meal",
    img: "https://im.whatshot.in/img/2020/Aug/4-cropped-19-1596617672.jpg",
    cost: 40,
    apply: () => {
      state.hunger = clamp(state.hunger + 50);
      state.happiness = clamp(state.happiness + 10);
      toast("+50 Hunger, +10 Happiness");
    }
  }
};


/* ======================================================
               FEED / PLAY / SLEEP
====================================================== */

function feedPet() {
  if (state.sleeping) return toast("Pet is sleeping!");

  if (state.inventory['food_small'] > 0) {
    state.inventory['food_small']--;
    itemDefinitions['food_small'].apply();
    state.coins += 2;         // ⭐ Action reward
  }
  else if (state.inventory['food_feast'] > 0) {
    state.inventory['food_feast']--;
    itemDefinitions['food_feast'].apply();
    state.coins += 6;
  }
  else {
    if (state.coins >= 5) {
      state.coins -= 2;
      state.hunger = clamp(state.hunger + 10);
      state.coins += 3;
      toast("Bought snack (+10 hunger, +1 coin)");
    } else {
      return toast("No food + not enough coins!");
    }
  }

  updateUI();
}

function playPet() {
  if (state.sleeping) return toast("Pet is sleeping!");

  if (state.inventory['toy_ball'] > 0) {
    state.inventory['toy_ball']--;
    state.happiness = clamp(state.happiness + 20);
    state.energy = clamp(state.energy - 12);
    state.coins += 6;      // ⭐ earned
  }
  else {
    state.happiness = clamp(state.happiness + 8);
    state.energy = clamp(state.energy - 10);
    state.coins += 5;
  }

  updateUI();
}

function sleepPet() {
  if (state.sleeping) return toast("Already sleeping");

  state.sleeping = true;
  state.coins += 8;   // ⭐ reward for sleep
  toast("Pet is sleeping...");

  const timer = setInterval(() => {
    state.energy = clamp(state.energy + 6);
    state.hunger = clamp(state.hunger - 3);
    state.health = clamp(state.health + 3);

    updateUI();

    if (state.energy >= 98) {
      state.sleeping = false;
      clearInterval(timer);
      toast("Pet woke up refreshed!");
    }
  }, 900);
}

/* ======================================================
                 USE ITEM
====================================================== */
function useItem(key) {
  if (state.inventory[key] <= 0) return toast("No item to use");

  state.inventory[key]--;
  itemDefinitions[key].apply();
  state.health = clamp(state.health + 5);

  state.coins += 7; // ⭐ reward
  updateUI();
}

/* ======================================================
                  SHOP – BUY ITEM
====================================================== */
function buyItem(key) {
  const def = itemDefinitions[key];
  if (!def) return toast("Invalid item!");

  if (state.coins < def.cost) return toast("Not enough coins!");

  state.coins -= def.cost;
  state.inventory[key]++;

  saveState();
  updateUI();
  toast(`Bought 1 ${def.title}`);
}

function openShop() {
  location.href = "shop.html";
}

/* ======================================================
                GAME TICK (NO passive coins)
====================================================== */
function gameTick() {
  state.hunger = clamp(state.hunger - 1);
  state.happiness = clamp(state.happiness - 0.6);

  if (state.hunger < 25 || state.energy < 20) {
    state.health = clamp(state.health - 2);
  }
  else if (state.happiness > 50 && state.energy > 40) {
    state.health = clamp(state.health + 1);
  }

  updateUI();
}

setInterval(gameTick, 5000);
setInterval(updateUI, 2000);

/* ======================================================
                EXPORT BUTTON FUNCTIONS
====================================================== */
window.feedPet = feedPet;
window.playPet = playPet;
window.sleepPet = sleepPet;
window.buyItem = buyItem;
window.useItem = useItem;
window.openShop = openShop;

/* ====================================================== */
updateUI();
toast("Welcome back! Take care of your pet.");
