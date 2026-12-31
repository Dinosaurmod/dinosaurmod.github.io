import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import bindAll from 'lodash.bindall';
import {connect} from 'react-redux';
import {closePaintSettingsModal} from '../reducers/modals';
import {setRoundedRectSeparate, setSelectionBoxColor, setBoundingBoxColor} from '../reducers/paint-settings';
import PaintSettingsModalComponent from '../components/dm-paint-settings-modal/paint-settings-modal.jsx';

const GUIDE_BLUE = '#009dec';
const GUIDE_GREY = '#aaaaaa';

const roundedRectSeparateKey = 'dm:paint:roundedRectSeparate';
const selectionBoxColorKey = 'dm:paint:selectionBoxColor';
const boundingBoxColorKey = 'dm:paint:boundingBoxColor';

class PaintSettingsModal extends React.Component {
    constructor (props) {
        super(props);
        this.state = {
            key: 0
        };

        bindAll(this, [
            'test',
            'handleRoundedRectSeparateChange',
            'handleSelectionBoxColorChange',
            'handleBoundingBoxColorChange',
            'handleResetSelectionBoxColor',
            'handleResetBoundingBoxColor',
            'handleResetBoxColorOptions'
        ]);
    }
    test () {
        console.log("test")
    }
    handleRoundedRectSeparateChange (e) {
        const isChecked = e.currentTarget.checked;
        console.log("hrect", isChecked)
        this.props.onRoundedRectSeparateChangee(isChecked);
        // if (refreshUI) refreshUI();
    }
    handleSelectionBoxColorChange (e) {
        const value = e.currentTarget.value;
        console.log("hselectbox", value)
        this.props.onSelectionBoxColorChangee(value);
        // if (refreshUI) refreshUI();
    }
    handleBoundingBoxColorChange (e) {
        const value = e.currentTarget.value;
        console.log("hboundbox", value)
        this.props.onBoundingBoxColorChangee(value);
        // if (refreshUI) refreshUI();
    }
    handleResetSelectionBoxColor (_, z, noConfirm) {
        if (!!noConfirm || confirm("Are you sure?")) {
            this.props.onSelectionBoxColorChangee(GUIDE_GREY);
        }
    }
    handleResetBoundingBoxColor (_, z, noConfirm) {
        if (!!noConfirm || confirm("Are you sure?")) {
            this.props.onBoundingBoxColorChangee(GUIDE_BLUE);
        }
    }
    handleResetBoxColorOptions () {
        if (confirm("Are you sure?")) {
            this.handleResetSelectionBoxColor(null, null, true);
            this.handleResetBoundingBoxColor(null, null, true);
        }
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
                roundedRectSeparate={this.props.roundedRectSeparate}
                onRoundedRectSeparateChange={this.handleRoundedRectSeparateChange}

                selectionBoxColor={this.props.selectionBoxColor}
                onSelectionBoxColorChange={this.handleSelectionBoxColorChange}

                boundingBoxColor={this.props.boundingBoxColor}
                onBoundingBoxColorChange={this.handleBoundingBoxColorChange}

                onResetSelectionBoxColor={this.handleResetSelectionBoxColor}
                onResetBoundingBoxColor={this.handleResetBoundingBoxColor}
                onResetBoxColorOptions={this.handleResetBoxColorOptions}
                
                guideBlueColor={this.GUIDE_BLUE}
                guideGreyColor={this.GUIDE_GREY}

                {...props}
            />
        );
    }
}

PaintSettingsModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,

    showRoundedRectMode: PropTypes.bool,

    roundedRectSeparate: PropTypes.bool,
    onRoundedRectSeparateChangee: PropTypes.func,

    selectionBoxColor: PropTypes.string,
    onSelectionBoxColorChangee: PropTypes.func,

    boundingBoxColor: PropTypes.string,
    onBoundingBoxColorChangee: PropTypes.func,
};

const mapStateToProps = state => ({
    showRoundedRectMode: state.scratchPaint.addonUtil.showRoundedRectMode,

    roundedRectSeparate: state.scratchGui.paintSettings.roundedRectSeparate,
    selectionBoxColor: state.scratchGui.paintSettings.selectionBoxColor,
    boundingBoxColor: state.scratchGui.paintSettings.boundingBoxColor
});

const mapDispatchToProps = (dispatch, ownProps) => ({
    onClose: () => dispatch(closePaintSettingsModal()),
    onRoundedRectSeparateChangee: (value) => {
        const newValue = value == null ? false : value;
        console.log("rect", newValue)
        if (ownProps.showRoundedRectMode != newValue) {
            dispatch({
                type: 'scratch-paint/addon-util/TOGGLE_ROUNDED_RECT_MODE',
                enabled: newValue
            });
        }
        localStorage?.setItem(roundedRectSeparateKey, newValue);
        dispatch(setRoundedRectSeparate(newValue))
    },
    onSelectionBoxColorChangee: (value) => {
        const newValue = value == null ? GUIDE_GREY : value;
        console.log("selectbox", newValue)
        localStorage?.setItem(selectionBoxColorKey, newValue);
        dispatch(setSelectionBoxColor(newValue))
    },
    onBoundingBoxColorChangee: (value) => {
        const newValue = value == null ? GUIDE_BLUE : value;
        console.log("boundbox", newValue)
        localStorage?.setItem(boundingBoxColorKey, newValue);
        dispatch(setBoundingBoxColor(newValue))
    }
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(PaintSettingsModal));