cd /home/claude/gym; DEN=$1 node set/out.mjs write 2>&1 | tail -8; mv app/data/venue.bin bin/; python3 pk.py; sh mk.sh; ls -la app/data | awk '{print $5,$9}'
