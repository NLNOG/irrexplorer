import React, {Component} from 'react';
import PropTypes from 'prop-types';

import Spinner from "../common/spinner";
import PrefixTableBody from "./prefixTableBody";
import {findIrrSourceColumns, sortPrefixesDataBy} from "../../utils/prefixData";
import PrefixTableHeader from "./prefixTableHeader";
import WhoisModal from "./whoisModal";
import TableFooter from "../common/tableFooter";
import api from "../../services/api";


class PrefixTable extends Component {
    state = {sortedPrefixesData: [], irrSourceColumns: [], showHierarchy: false, messageExplanations: {}}

    constructor(props) {
        super(props);
        this.whoisModalRef = React.createRef();
    }

    componentDidMount() {
        this.updateState();
        this.loadMessageExplanations();
    }

    async loadMessageExplanations() {
        const {data} = await api.getMessageCatalogue();
        if (data) {
            const messageExplanations = Object.fromEntries(
                data.map(({key, explanation}) => [key, explanation]));
            this.setState({messageExplanations});
        }
    }

    componentDidUpdate(prevProps) {
        if (prevProps.prefixesData !== this.props.prefixesData)
            this.updateState();
    }

    updateState() {
        const defaultKey = this.props.defaultSortSmallestFirst ? 'prefixSmallestFirst' : 'prefix';
        this.setState({
            sortedPrefixesData: sortPrefixesDataBy(this.props.prefixesData, defaultKey),
            irrSourceColumns: findIrrSourceColumns(this.props.prefixesData),
            showHierarchy: defaultKey === 'prefix',
        });

    }

    handleSort = ({key, order}) => {
        const sortedPrefixesData = sortPrefixesDataBy(this.props.prefixesData, key, order);
        this.setState({sortedPrefixesData, showHierarchy: key === 'prefix' && order === 'asc'});
    }

    handleIrrRouteSelect = (prefix, asn, sourceName, rpslText, rpkiStatus) => {
        this.whoisModalRef.current.openWithContent(prefix, asn, sourceName, rpslText, rpkiStatus);
    }

    renderTableContent() {
        if (!this.props.hasLoaded)
            return this.renderTablePlaceholder(<Spinner/>);
        if (!this.props.prefixesData.length)
            return this.renderTablePlaceholder("No prefixes were found or query was too large to execute.");
        return <PrefixTableBody
            irrSourceColumns={this.state.irrSourceColumns}
            prefixesData={this.state.sortedPrefixesData}
            reducedColour={this.props.reducedColour}
            filterWarningError={this.props.filterWarningError}
            handleIrrRouteSelect={this.handleIrrRouteSelect}
            messageExplanations={this.state.messageExplanations}
            showHierarchy={this.state.showHierarchy}
        />
    }

    renderTablePlaceholder(placeholder) {
        return (
            <tbody>
            <tr>
                <td colSpan="5" className="text-center">{placeholder}</td>
            </tr>
            </tbody>
        );
    }

    render() {
        return (
            <>
                <table className="table table-sm mb-5 table-fixed table-striped">
                    <PrefixTableHeader
                        irrSourceColumns={this.state.irrSourceColumns}
                        onSort={this.handleSort}
                        reducedColour={this.props.reducedColour}
                    />
                    {this.renderTableContent()}
                    <TableFooter url={this.props.apiCallUrl} />
                </table>
                <WhoisModal ref={this.whoisModalRef}/>
            </>
        );
    }
}

PrefixTable.propTypes = {
    prefixesData: PropTypes.arrayOf(PropTypes.object).isRequired,
    hasLoaded: PropTypes.bool,
    reducedColour: PropTypes.bool,
    filterWarningError: PropTypes.bool,
    apiCallUrl: PropTypes.string,
    defaultSortSmallestFirst: PropTypes.bool,
};


export default PrefixTable;
