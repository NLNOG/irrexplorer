from ipaddress import ip_network

import pytest

from irrexplorer.api.collectors import PrefixCollector
from irrexplorer.state import RIR, DataSource, RouteInfo


@pytest.mark.parametrize(
    "rirstats, prefix, expected",
    [
        # Spans entries from different RIRs
        ([("45.13.0.0/17", RIR.RIPENCC), ("45.13.128.0/17", RIR.ARIN)], "45.13.0.0/16", None),
        # ARDC space, even though ARIN lists it in its stats
        ([("44.0.0.0/8", RIR.ARIN)], "44.31.0.0/24", RIR.ARDC),
        # Partly ARDC space
        ([("44.0.0.0/8", RIR.ARIN)], "44.0.0.0/8", None),
        # ARDC_SPACE is IPv4, which must not break IPv6 lookups
        ([], "2001:db8::/32", None),
    ],
)
def test_rir_for_prefix(rirstats, prefix, expected):
    collector = PrefixCollector(None)
    collector.rirstats = [
        RouteInfo(source=DataSource.RIRSTATS, prefix=ip_network(p), rir=rir) for p, rir in rirstats
    ]
    assert collector._rir_for_prefix(ip_network(prefix)) == expected
