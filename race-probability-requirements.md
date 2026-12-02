Implement a dynamic Race-Based Probability System in the existing Character Generator.

This is an important gameplay mechanic. Currently, character attributes are treated as independent random spins. I want the selected race to influence the probability distribution of subsequent stat and ability wheels.

The race should influence what kind of character is likely to be generated.

## 1. Race-dependent stat probabilities

After the Race wheel is completed, use the selected race to dynamically modify the probability weights of relevant wheels.

For example:

**Human**
- Balanced distribution across all attributes.
- No significant racial advantages or disadvantages.
- Good adaptability.

**Elf**
- Higher probability of excellent Speed.
- Higher probability of excellent IQ.
- Higher probability of magical abilities and precision.
- Lower probability of exceptional Strength and Durability.

**Dwarf**
- Higher probability of excellent Strength.
- Higher probability of excellent Durability.
- Higher probability of Weapon Mastery.
- Lower probability of exceptional Speed.

**Orc**
- Higher probability of excellent Strength.
- Higher probability of excellent Durability.
- Higher probability of physical combat abilities.
- Lower probability of exceptional IQ and magical abilities.

**Giant**
- Very high probability of excellent Strength.
- Very high probability of excellent Durability.
- Lower probability of high Speed and agility.

**Dragonborn**
- Higher probability of excellent Strength and Durability.
- Higher probability of elemental abilities.
- Higher probability of powerful enchantments.

**Vampire**
- Higher probability of excellent Speed.
- Higher probability of excellent Strength.
- Higher probability of regeneration, life drain and darkness-related powers.
- Increased likelihood of specific weaknesses.

**Werewolf**
- Higher probability of Strength and Speed.
- Higher probability of regeneration and physical combat abilities.
- Increased likelihood of weaknesses associated with its species.

**Angel**
- Higher probability of magical and holy abilities.
- Higher probability of Speed and Durability.
- Increased likelihood of light-related enchantments.

**Demon**
- Higher probability of Strength and supernatural abilities.
- Higher probability of darkness, fire and corruption-related powers.
- Increased likelihood of demonic weaknesses or traits.

**Golem**
- Extremely high probability of Durability.
- High probability of Strength.
- Lower probability of Speed and IQ.

**Android**
- Higher probability of IQ and precision.
- Higher probability of Durability and technological abilities.
- More balanced physical attributes.

These are initial balancing examples, not fixed limitations. Make every race configurable.

Apply the same principle to all existing races, including their subtypes.

## 2. Use dynamic probability weights

Do not simply add fixed bonuses to the final stat score.

Modify the probability weights of the actual wheel options.

For example, an ordinary Strength wheel might have:

| Strength tier | Base weight |
|---|---:|
| Feeble | 10 |
| Weak | 15 |
| Average | 25 |
| Strong | 20 |
| Superhuman | 15 |
| Monstrous | 8 |
| Godlike | 5 |
| Boundless | 2 |

For an Orc, the system might apply a racial modifier:

| Strength tier | Base weight | Orc multiplier |
|---|---:|---:|
| Feeble | 10 | 0.5x |
| Weak | 15 | 0.7x |
| Average | 25 | 0.9x |
| Strong | 20 | 1.3x |
| Superhuman | 15 | 1.7x |
| Monstrous | 8 | 2.0x |
| Godlike | 5 | 2.0x |
| Boundless | 2 | 1.5x |

Calculate the final weight by multiplying the base weight by the race modifier.

Then normalize the resulting weights to calculate the actual probabilities.

These numbers are illustrative. Implement configurable values rather than hardcoding these exact multipliers.

## 3. Different races should specialise in different attributes

Create a centralized race configuration system.

Each race should have configurable modifiers for:

- Strength
- Speed
- Durability
- IQ
- Fighting Capability
- Weapon Mastery
- Extra Powers
- Power Mastery
- Weapon Enchantment
- Regeneration
- Elemental abilities
- Magical abilities
- Physical abilities
- Special racial abilities

Allow individual races to have both advantages and disadvantages.

A race should not automatically have high probabilities in every attribute just because it is rare or powerful.

## 4. Race subtype influence

Subtypes should further modify probabilities.

For example:

- Fire Dragonborn: Higher Fire-related powers and enchantments.
- Ice Dragonborn: Higher Ice-related powers and enchantments.
- Shadow Elf: Higher Stealth, Speed and Darkness-related powers.
- High Elf: Higher IQ and magical mastery.
- Blood Vampire: Higher Regeneration, Life Drain and Blood-related abilities.

The subtype modifier should be applied on top of the main race modifier.

## 5. Make conditional probabilities visible

When a user selects a race and opens a stat wheel, show the adjusted probability distribution.

For example:

"Orc – Strength Probability"

- Feeble: 3%
- Weak: 7%
- Average: 20%
- Strong: 30%
- Superhuman: 22%
- Monstrous: 12%
- Godlike: 5%
- Boundless: 1%

These are illustrative probabilities.

Display a small notification such as:

"Orc racial trait: Enhanced physical strength. Your odds of rolling higher Strength tiers have increased."

Show the adjusted probabilities in the wheel information panel.

## 6. Extend racial influence to powers and weaknesses

Race should influence the probability of receiving compatible powers, enchantments and weaknesses.

Examples:

- Fire Dragonborn should have increased odds of Fire powers and Fire enchantments.
- Vampires should have increased odds of Regeneration and Life Drain, but also relevant weaknesses.
- Angels should have increased odds of Holy and Light abilities.
- Demons should have increased odds of Corruption and Darkness abilities.
- Elementals should have increased odds of powers matching their elemental subtype.

Do not guarantee these outcomes. They should remain weighted probabilities unless an explicit racial rule guarantees something.

## 7. Probability calculation and transparency

The final probability must be calculated using:

Final Weight = Base Weight × Race Modifier × Subtype Modifier × Other Applicable Modifiers

Final Probability = (Final Weight / Sum of all enabled option weights) × 100

Support configurable minimum and maximum multipliers to prevent extreme probability distortion.

Do not allow disabled options to participate in random selection.

Store the final probability distribution used at the time of each spin in the generation history.

This ensures historical characters remain unchanged if race configurations are edited later.

## 8. Maintain fairness and balance

Important rules:

- A race's advantages should increase its chances, not guarantee high stats.
- A weaker race must still have a chance to roll extraordinary stats.
- Rare races should not automatically receive the best results in every category.
- Racial weaknesses should balance racial advantages where appropriate.
- Different races should have distinct probability profiles.
- Avoid making every race feel identical.
- Avoid making one race objectively superior in every situation.

## 9. Implementation and testing

Integrate this system into the existing backend weighted-random selection engine.

Do not implement racial modifiers only in the frontend.

Test at least:
- Human versus Orc Strength distributions.
- Elf versus Giant Speed distributions.
- Dwarf versus Elf Weapon Mastery distributions.
- Vampire versus Human regeneration probabilities.
- Different Dragonborn subtypes and elemental abilities.

Run simulation tests with at least 10,000 spins per configuration and verify that the observed results approximately match the calculated probabilities.

Also verify that all adjusted probabilities add up to 100%.

Do not break existing wheel animations, character generation, spin history, replay, collection or character profiles.

The final goal is to make race selection meaningful: the race should influence the character's natural talents, strengths, weaknesses and likely abilities while preserving randomness and the possibility of exceptional characters.