import _ from 'lodash';

export function findIrrSourceColumns(prefixesData) {
    // Other than a few fixed columns, there are columns for each source
    // found for at least one prefix. This method therefore finds the set
    // of all IRR sources, used to display the columns.
    let irrSources = [];
    for (const prefixData of prefixesData) {
        const sourcesForPrefix = Object.keys(prefixData.irrRoutes);
        irrSources.push(...sourcesForPrefix);
    }
    return _.uniq(irrSources).sort();
}

// The backend does not query prefixes shorter than these, see
// MINIMUM_PREFIX_SIZE in settings.py
const minimumPrefixLength = {4: 9, 6: 29};

export function findLeastSpecific(queryPrefix, prefixesData) {
    // The prefix query page also shows all overlaps of the least specific
    // overlapping prefix, if it is shorter than the query. This returns that
    // prefix, or null, skipping prefixes the backend will not query.
    const queryPrefixLength = parseInt(queryPrefix.split('/')[1], 10);
    const allPrefixes = prefixesData.map(({prefix}) => {
        const [ip, len] = prefix.split('/')
        return {ip, len: parseInt(len, 10)};
    }).filter(({ip, len}) => len >= minimumPrefixLength[ip.includes(':') ? 6 : 4]);
    if (!allPrefixes.length)
        return null;
    allPrefixes.sort((a, b) => a.len - b.len);
    const leastSpecific = allPrefixes[0];
    if (!queryPrefixLength || leastSpecific.len < queryPrefixLength)
        return leastSpecific.ip + '/' + leastSpecific.len;
    return null;
}

export function sortPrefixesDataBy(prefixesData, key, order = 'asc') {
    if (key === 'prefix') key = 'prefixSortKeyIpPrefix';
    if (key === 'prefixSmallestFirst') key = 'prefixSortKeyReverseNetworklenIp';
    if (key === 'bgpOrigins') key = 'bgpOrigins.0';
    if (key === 'rpkiRoutes') key = 'rpkiRoutes.0.asn';
    if (key.startsWith('irrRoutes')) key += '.0.asn';
    if (key === 'messages') key = 'goodnessOverall';
    return _.orderBy(prefixesData, [key], [order]);
}
