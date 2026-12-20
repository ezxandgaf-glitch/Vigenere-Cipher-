const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const messageInput = document.getElementById("message");
const keyInput = document.getElementById("key");
const result = document.getElementById("result");
const steps = document.getElementById("steps");
const inputStatus = document.getElementById("inputStatus");
const resultType = document.getElementById("resultType");
const resultDescription = document.getElementById("resultDescription");

function cleanKey(key) {
  return key.toUpperCase().replace(/[^A-Z]/g, "");
}
function transform(text, key, decrypt = false) {
  const normalizedKey = cleanKey(key);
  if (!normalizedKey) throw new Error("Please enter a key containing at least one letter (A–Z).");
  let keyIndex = 0;
  const breakdown = [];
  const output = [...text].map((character) => {
    const upper = character.toUpperCase();
    const position = alphabet.indexOf(upper);
    if (position === -1) return character;
    const keyLetter = normalizedKey[keyIndex % normalizedKey.length];
    const shift = alphabet.indexOf(keyLetter);
    const resultIndex = (position + (decrypt ? -shift : shift) + 26) % 26;
    const outputLetter = alphabet[resultIndex];
    if (breakdown.length < 36) breakdown.push({plain: upper, key: keyLetter, shift, output: outputLetter});
    keyIndex++;
    return character === upper ? outputLetter : outputLetter.toLowerCase();
  }).join("");
  return {output, breakdown};
}
function run(decrypt) {
  try {
    if (!/^[A-Za-z]+$/.test(keyInput.value.trim())) {
      throw new Error("Please enter a secret key using letters A–Z only.");
    }
    const {output, breakdown} = transform(messageInput.value, keyInput.value, decrypt);
    result.textContent = output || "—";
    resultType.textContent = decrypt ? "DECRYPTED TEXT" : "ENCRYPTED TEXT";
    resultDescription.textContent = `${breakdown.length} alphabetic character(s) processed`;
    steps.innerHTML = "";
    breakdown.forEach(item => {
      const chip = document.createElement("span");
      chip.className = "step-chip";
      const first = document.createElement("b"); first.textContent = item.plain;
      const middle = document.createElement("small"); middle.textContent = `${decrypt ? "−" : "+"}${item.shift}`;
      const last = document.createElement("strong"); last.textContent = item.output;
      chip.append(first, middle, last); steps.appendChild(chip);
    });
    inputStatus.textContent = decrypt ? "Decryption complete. The same key is required to recover the message." : "Encryption complete. Share the key securely with the intended recipient.";
  } catch (error) {
    inputStatus.textContent = error.message;
    result.textContent = "Waiting for valid input…";
    resultType.textContent = "INPUT REQUIRED";
    resultDescription.textContent = "Check the message and secret key, then try again.";
    steps.innerHTML = "";
  }
}
document.getElementById("encryptBtn").addEventListener("click", () => run(false));
document.getElementById("decryptBtn").addEventListener("click", () => run(true));
document.getElementById("copyBtn").addEventListener("click", async () => {
  const button = document.getElementById("copyBtn");
  try {
    await navigator.clipboard.writeText(result.textContent);
    button.textContent = "Copied ✓";
    setTimeout(() => button.textContent = "Copy result ↗", 1400);
  } catch {
    button.textContent = "Select text to copy";
  }
});
const matrix = document.getElementById("heroMatrix");
for (let i = 0; i < 32; i++) {
  const cell = document.createElement("span");
  cell.textContent = alphabet[(i * 7 + 3) % 26];
  matrix.appendChild(cell);
}
const menuButton = document.getElementById("menuBtn");
const navigation = document.getElementById("nav");
menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll("#nav a").forEach(link => link.addEventListener("click", () => {
  navigation.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));
// Show the classic worked example on first load.
run(false);
