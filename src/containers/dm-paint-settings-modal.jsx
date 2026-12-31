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
        this.scratchPaint = ReduxStore?.getState()?.scratchPaint;
        this.GUIDE_BLUE = '#009dec';
        this.GUIDE_GREY = '#aaaaaa';

        bindAll(this, [
            'test',
            'getRoundedRectSeparate',
            'handleRoundedRectSeparateChange',
            'getSelectionBoxColor',
            'handleSelectionBoxColorChange',
            'getBoundingBoxColor',
            'handleBoundingBoxColorChange',
            'handleResetSelectionBoxColor',
            'handleResetBoundingBoxColor',
            'handleResetBoxColorOptions'
        ]);
    }
    test () {
        console.log("test")
    }
    getRoundedRectSeparate () {
        return localStorage?.getItem("dm:paint:roundedRectSeparate") ?? false;
    }
    handleRoundedRectSeparateChange (e, refreshUI) {
        localStorage?.setItem("dm:paint:roundedRectSeparate", e.currentTarget.checked);
        if (refreshUI) refreshUI();
        ReduxStore?.dispatch({
            type: 'scratch-paint/addon-util/TOGGLE_ROUNDED_RECT_MODE',
            enabled: e.currentTarget.checked
        });
    }
    getSelectionBoxColor () {
        return localStorage?.getItem("dm:paint:selectionBoxColor") ?? this.GUIDE_GREY;
    }
    handleSelectionBoxColorChange (e, refreshUI) {
        localStorage?.setItem("dm:paint:selectionBoxColor", e.currentTarget.value);
        if (refreshUI) refreshUI();
    }
    getBoundingBoxColor () {
        return localStorage?.getItem("dm:paint:boundingBoxColor") ?? this.GUIDE_BLUE;
    }
    handleBoundingBoxColorChange (e, refreshUI) {
        localStorage?.setItem("dm:paint:boundingBoxColor", e.currentTarget.value);
        if (refreshUI) refreshUI();
    }
    handleResetSelectionBoxColor (e, refreshUI, noConfirm) {
        if (!!noConfirm || confirm("Are you sure?")) {
            localStorage?.setItem("dm:paint:selectionBoxColor", this.GUIDE_GREY);
            if (refreshUI) refreshUI();
        }
    }
    handleResetBoundingBoxColor (e, refreshUI, noConfirm) {
        if (!!noConfirm || confirm("Are you sure?")) {
            localStorage?.setItem("dm:paint:boundingBoxColor", this.GUIDE_BLUE);
            if (refreshUI) refreshUI();
        }
    }
    handleResetBoxColorOptions (e, refreshUI) {
        if (confirm("Are you sure?")) {
            this.handleResetSelectionBoxColor(null, null, true);
            this.handleResetBoundingBoxColor(null, null, true);
            if (refreshUI) refreshUI();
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
                roundedRectSeparate={this.getRoundedRectSeparate()}
                onRoundedRectSeparateChange={this.handleRoundedRectSeparateChange}
                selectionBoxColor={this.getSelectionBoxColor()}
                onSelectionBoxColorChange={this.handleSelectionBoxColorChange}

                boundingBoxColor={this.getBoundingBoxColor()}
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
};

const mapDispatchToProps = dispatch => ({
    onClose: () => dispatch(closePaintSettingsModal())
});

export default injectIntl(connect(
    (_ => ({})),
    mapDispatchToProps
)(PaintSettingsModal));