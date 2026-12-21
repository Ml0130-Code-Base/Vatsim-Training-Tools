use strict; use warnings; use FindBin; use lib $FindBin::Bin; use Cifp;
# verify.pl <FAACIFP18> <IN_CIFP.txt> <airports...>
# The decoded SID, STAR and approach set at each field against the cycle's manifest, every fix a leg
# names resolved, and each runway's ILS category against its localizer record. Prints a count per
# field and a total. Exits 1 on any mismatch or unresolved fix, and 2 when it compared no procedure,
# so a run that checked nothing never reads as a pass (issue #91).
my ($cifp,$man,@apts)=@ARGV;
die "usage: verify.pl <FAACIFP18> <IN_CIFP.txt> <airports...>\n" unless defined $man && @apts;
my $M = Cifp::load_cifp($cifp,\@apts);
my %mf;
open my $F,"<",$man or die "$man: $!"; while(<$F>){ chomp; s/\r//; my ($ma,$mt,$mi)=split /\t/; next unless defined $mi; push @{$mf{$ma}{$mt}}, $mi; }
my ($bad,$unres,$tot)=(0,0,0);
for my $apt (@apts){
  my $A=$M->{apt}{$apt} or do {
    my $n = 0; $n += scalar @{$mf{$apt}{$_}||[]} for qw(SID STAR SIAP);
    print "$apt: no airport record in CIFP", ($n ? "; the manifest lists $n procedures there, so this is a MISMATCH" : ''), "\n";
    $bad++ if $n; next; };
  my @count;
  for my $pair (['D','SID'],['E','STAR'],['F','SIAP']){
    my ($k,$t)=@$pair;
    my @d = sort keys %{$A->{proc}{$k}}; my @m = sort @{$mf{$apt}{$t}||[]};
    $tot += @m; push @count, "$t ".scalar(@m);
    # decoded ident is cols 14-19 (6 chars, trimmed); manifest ident is the same string
    if ("@d" ne "@m") { $bad++; print "$apt $t MISMATCH\n  decoded : @d\n  manifest: @m\n"; }
  }
  print "$apt: ", join(', ', @count), "\n";
  # every fix a procedure leg names resolves, a runway only inside this airport
  my %missing;
  for my $k (qw(D E F)) { for my $P (values %{$A->{proc}{$k}}) { for my $tr (keys %{$P->{tr}}) { for my $g (@{$P->{tr}{$tr}}) {
    next if $g->{fix} eq '' ;
    next if $g->{pt} =~ /^(FM)$/;
    my $p = Cifp::resolve($M,$apt,$g);
    if (!$p) { $missing{"$P->{id}:$g->{fix}($g->{fsec})"}++; }
  }}}}
  if (%missing) { $unres += keys %missing; print "$apt: unresolved fixes: ", join(' ', sort keys %missing), "\n"; }
  # cross-check runway localizer ident/category against the I records; a disagreement is printed, not failed
  for my $r (values %{$A->{rwy}}) { next unless $r->{locid};
    my ($li) = grep { $_->{id} eq $r->{locid} } values %{$A->{loc}};
    if (!$li) { print "$apt $r->{id}: G record names loc $r->{locid} but no I record\n"; next; }
    print "$apt $r->{id}: category G=$r->{cat} I=$li->{cat}\n" if $r->{cat} ne $li->{cat};
  }
}
print "checked $tot manifest procedures across ".scalar(@apts)." fields; mismatches: $bad; unresolved fixes: $unres\n";
if (!$tot) { print "NOTHING COMPARED: no manifest procedure at these fields was checked. This is not a pass.\n"; exit 2; }
exit(($bad || $unres) ? 1 : 0);
