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
const colorPaletteKey = 'dm:paint:colorPalette';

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
            'handleResetBoxColorOptions',
            'getRandomColor',
            'handleAddColor',
            'handleRemoveColor'
        ]);
    }
    test () {
        console.log("test")
    }
    handleRoundedRectSeparateChange (e) {
        const isChecked = e.currentTarget.checked;
        this.props.onRoundedRectSeparateChangee(isChecked);
        // if (refreshUI) refreshUI();
    }
    handleSelectionBoxColorChange (e) {
        const value = e.currentTarget.value;
        this.props.onSelectionBoxColorChangee(value);
        // if (refreshUI) refreshUI();
    }
    handleBoundingBoxColorChange (e) {
        const value = e.currentTarget.value;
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

    getRandomColor () {
        // copied from the paint repo
        const random = (function (seed) {
            let mW = seed;
            let mZ = 987654321;
            const mask = 0xffffffff;
            return function () {
                mZ = ((36969 * (mZ & 65535)) + (mZ >> 16)) & mask;
                mW = ((18000 * (mW & 65535)) + (mW >> 16)) & mask;
                let result = ((mZ << 16) + mW) & mask;
                result /= 4294967296;
                return result + 1;
            };
        }(Math.round(Math.random() * 100000)));
        const r = Math.max(parseInt(random() * 100, 10) % 256, 1);
        const g = Math.max(parseInt(random() * 100, 10) % 256, 1);
        const b = Math.max(parseInt(random() * 100, 10) % 256, 1);
        return `rgb(${r},${g},${b})`;
    };
    handleAddColor () {
        let randomColor = this.getRandomColor();
        this.props.onAddColorToPalette(randomColor);
        this.forceUpdate();
    }
    handleRemoveColor () {
        alert("This does not do anything yet!")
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

                colorPalette={this.props.colorPalette}
                onAddColor={this.handleAddColor}
                onEditColor={(oldColor, newColor) => this.props.onEditColorFromPalette(oldColor, newColor, this.forceUpdate())}
                onRemoveColor={this.handleRemoveColor}
                
                guideBlueColor={GUIDE_BLUE}
                guideGreyColor={GUIDE_GREY}

                {...props}
            />
        );
    }
}

PaintSettingsModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
    
    onUpdateImage: PropTypes.func,

    showRoundedRectMode: PropTypes.bool,

    roundedRectSeparate: PropTypes.bool,
    onRoundedRectSeparateChangee: PropTypes.func,

    selectionBoxColor: PropTypes.string,
    onSelectionBoxColorChangee: PropTypes.func,

    boundingBoxColor: PropTypes.string,
    onBoundingBoxColorChangee: PropTypes.func,

    colorPalette: PropTypes.object,
    onAddColorToPalette: PropTypes.func,
    onEditColorFromPalette: PropTypes.func,
};

const mapStateToProps = state => ({
    showRoundedRectMode: state.scratchPaint.addonUtil.showRoundedRectMode,

    onUpdateImage: state.scratchGui.paintSettings.onUpdateImage,
    roundedRectSeparate: state.scratchGui.paintSettings.roundedRectSeparate,
    selectionBoxColor: state.scratchGui.paintSettings.selectionBoxColor,
    boundingBoxColor: state.scratchGui.paintSettings.boundingBoxColor,
    
    colorPalette: state.scratchPaint.addonUtil.colorPalette,
});

const mapDispatchToProps = (dispatch, ownProps) => ({
    onClose: () => dispatch(closePaintSettingsModal()),
    onRoundedRectSeparateChangee: (value) => {
        const newValue = value == null ? false : value;
        if (ownProps.showRoundedRectMode != newValue) {
            dispatch({
                type: 'scratch-paint/addon-util/TOGGLE_ROUNDED_RECT_MODE',
                enabled: newValue
            });
        }
        localStorage?.setItem(roundedRectSeparateKey, newValue);
        dispatch(setRoundedRectSeparate(newValue));
    },
    onSelectionBoxColorChangee: (value) => {
        const newValue = value == null ? GUIDE_GREY : value;
        localStorage?.setItem(selectionBoxColorKey, newValue);
        dispatch(setSelectionBoxColor(newValue));
        if (ownProps.onUpdateImage) ownProps.onUpdateImage();
    },
    onBoundingBoxColorChangee: (value) => {
        const newValue = value == null ? GUIDE_BLUE : value;
        localStorage?.setItem(boundingBoxColorKey, newValue);
        dispatch(setBoundingBoxColor(newValue));
        if (ownProps.onUpdateImage) ownProps.onUpdateImage();
    },
    onAddColorToPalette: (color) => {
        const colorStyle = {
            primary: color, // do this since gradient color swatches are not supported (yet?)
            secondary: null,
            gradientType: 1
        };
        let colorPalette = JSON.parse(localStorage.getItem(colorPaletteKey) || '[]');
        colorPalette.push(colorStyle);
        localStorage?.setItem(colorPaletteKey, JSON.stringify(colorPalette));
        if (ownProps.colorPalette != colorPalette) {
            dispatch({
                type: 'scratch-paint/addon-util/ADD_COLOR_TO_PALETTE',
                color: colorStyle
            });
        }
    },
    onEditColorFromPalette: (oldColor, newColor, update) => {
        const colorStyle = {
            primary: oldColor, // do this since gradient color swatches are not supported (yet?)
            secondary: null,
            gradientType: 1
        };
        
        const newColorStyle = {
            primary: newColor, // do this since gradient color swatches are not supported (yet?)
            secondary: null,
            gradientType: 1
        };

        let colorPalette = JSON.parse(localStorage.getItem(colorPaletteKey) || '[]');
        let newColorPalette = [];
        colorPalette.forEach((color) => {
            if ((color.primary).toLowerCase() == oldColor.toLowerCase()) {
                newColorPalette.push(newColorStyle);
            } else {
                newColorPalette.push(color);
            }
        });
        localStorage?.setItem(colorPaletteKey, JSON.stringify(newColorPalette));

        if (ownProps.colorPalette != newColorPalette) {
            dispatch({
                type: 'scratch-paint/addon-util/EDIT_COLOR_FROM_PALETTE',
                color: colorStyle,
                newColor: newColorStyle
            });
        };

        update();
    }
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(PaintSettingsModal));