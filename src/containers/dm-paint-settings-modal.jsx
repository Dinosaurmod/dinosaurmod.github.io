import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import bindAll from 'lodash.bindall';
import {connect} from 'react-redux';
import {closePaintSettingsModal} from '../reducers/modals';
import PaintSettingsModalComponent from '../components/dm-paint-settings-modal/paint-settings-modal.jsx';

class PaintSettingsModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'test',
        ]);
    }
    test () {
        console.log("test")
    }
    render () {
        const {
            /* eslint-disable no-unused-vars */
            onClose,
            /* eslint-enable no-unused-vars */
            ...props
        } = this.props;
        return (
            <PaintSettingsModalComponent
                onClose={this.props.onClose}
                {...props}
            />
        );
    }
}

PaintSettingsModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
};

const mapDispatchToProps = dispatch => ({
    onClose: () => dispatch(closePaintSettingsModal())
});

export default injectIntl(connect(
    (_ => ({})),
    mapDispatchToProps
)(PaintSettingsModal));