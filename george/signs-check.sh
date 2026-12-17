set -eu
trap 'rm -f check-signs.tmp' EXIT
variants=osm
if test -f adjust.json; then variants="nsw osm"; fi
for variant in $variants
do
 echo "Station geometry check ($variant)"
 node signs-test.cjs "$variant"
 python3 signs-audit.py --strict
done
