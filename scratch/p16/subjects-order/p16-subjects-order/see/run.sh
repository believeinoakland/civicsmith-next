O="$1"; D="$2"; shift 2
W=(node see.mjs oak /app/proceeding/ENT-5 $D $O "click:Hold an order as an obligation" "click:A decision or an order made" "pick:Which decision or order=1" "fill:What has to be done=Produce the 2024 rent schedules" "fill:The paragraph that says so=paragraph 4" "fill:By which day=2027-01-30")
"${W[@]}" "$@" 2>&1 | grep -v "Warn\|unanswered\|trace-warn"
