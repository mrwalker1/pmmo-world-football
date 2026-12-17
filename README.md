# Penalty Club

A cooperative PMMO shooting drill for 1–4 players. Stand on a white penalty spot, face the nearer goal, aim at a moving gold target and use the normal fire control. Five hits complete a round. Targets return after three seconds.

The host handles shots as projectiles and targets as mobs. The spot is an honour rule. There is no dribbling or simulated rolling ball.

Run node build.cjs to regenerate the assets, then node test.cjs to check the package. The original shooter files are retained for reference and excluded from the football manifest.

For a host smoke test, join with two players, alternate hits, check the fifth resets the counter, and verify a miss leaves the counter unchanged.
