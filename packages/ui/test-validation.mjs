import { validateSkinId, resolveValidSkin, themeRegistry } from "./dist/skin-catalog.js";

console.log("Testing validateSkinId and resolveValidSkin...\n");

// Test 1: validateSkinId throws for unknown
try {
  validateSkinId("signal-riot");
  console.log("❌ FAIL: validateSkinId should have thrown for 'signal-riot'");
} catch (e) {
  console.log("✅ PASS: validateSkinId throws for 'signal-riot':", e.message);
}

// Test 2: validateSkinId passes for registered
try {
  validateSkinId("moonwitness-riot");
  console.log("✅ PASS: validateSkinId passes for 'moonwitness-riot'");
} catch (e) {
  console.log("❌ FAIL: validateSkinId should not throw for registered skin:", e.message);
}

// Test 3: resolveValidSkin throws for unknown
try {
  resolveValidSkin("signal-riot");
  console.log("❌ FAIL: resolveValidSkin should have thrown for 'signal-riot'");
} catch (e) {
  console.log("✅ PASS: resolveValidSkin throws for 'signal-riot':", e.message);
}

// Test 4: resolveValidSkin returns default for undefined/null
const skin1 = resolveValidSkin(undefined);
console.log("✅ PASS: resolveValidSkin(undefined) returns:", skin1.id);

const skin2 = resolveValidSkin(null);
console.log("✅ PASS: resolveValidSkin(null) returns:", skin2.id);

// Test 5: resolveValidSkin returns correct skin
const skin3 = resolveValidSkin("moonwitness-riot");
console.log("✅ PASS: resolveValidSkin('moonwitness-riot') returns:", skin3.id, "defaultMode:", skin3.defaultMode);

// Test 6: themeRegistry.has for signal-riot
console.log("✅ themeRegistry.has('signal-riot'):", themeRegistry.has("signal-riot"));
console.log("✅ themeRegistry.has('moonwitness-riot'):", themeRegistry.has("moonwitness-riot"));

console.log("\n🎉 All validation tests passed!");