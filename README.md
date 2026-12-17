# Five Yard Football

A weapon-free Project MMO engine 1 possession game for two to four players. Blue attacks the orange crossbar. Orange attacks blue. The first team to three wins.

## Enter

Once the owner publishes this root directory on a public GitHub default branch, open https://brickwall.dev/mmo/ and stand on the ground facing at least 2.5 clear units. Open Game menu, paste the bare repository URL, choose Create portal and walk through. Reuse an existing portal for that destination.

Walk onto the pitch with a friend. The ten-second countdown starts with two players. Join before kickoff for doubles. Leaving the pitch resets play. After a win, a rematch starts in five seconds.

## Play

Run within 1.2 units of centre to claim possession. Follow the HUD. First touch protects you for 1.5 seconds. After that a teammate within 2.4 units automatically receives possession and an opponent within 1.55 can steal it. Spread out to avoid unwanted transfers.

Run across the opposing goal line between the posts with possession. Going wide or crossing your own line returns play to centre. After each goal return to the centre spot for the next possession.

Engine 1 has no documented rigid-body ball, direct kick input, aim vector or ball collision events. A passive follower represents the ball. The HUD and carrier position determine play even if the follower lags or stays away from centre after reset. Transfers are automatic. No free shots, independent rolling or airborne passes.

## Checks

Run node test.cjs for static checks. For a Luau simulation, wrap scripts/server.luau inside a function, set HZ to 60, assign both returns to local handle, step and append match-test.luau. Neither test is in the world manifest. In the host, check follower handoffs, goal resets and match completion with two players.

Reference https://brickwall.dev/mmo/docs/llms-full.txt

