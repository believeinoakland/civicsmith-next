# it.sh file item... : print item with preceding comments
f=$1; shift
for n in "$@"; do awk -v n="$n" '
/^\/\*\*/ {buf=""} {line=$0}
{ if ($0 ~ "^export (declare )?(const|type|interface) " n "[^A-Za-z0-9_]") {print "-- " FILENAME ":" NR; printf "%s", buf; p=1} }
p {print; if (getline nx <= 0) exit; while (nx !~ /^$/ && nx !~ /^(\/\*\*|\/\/|export)/) {print nx; if ((getline nx) <= 0) exit} exit}
{buf = buf $0 "\n"; if ($0=="") buf=""}' $f; done
