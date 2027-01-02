import { defineMessages, FormattedMessage, intlShape, injectIntl } from 'react-intl';
import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import bindAll from 'lodash.bindall';
import Box from '../box/box.jsx';
import Modal from '../../containers/modal.jsx';
import FancyCheckbox from '../tw-fancy-checkbox/checkbox.jsx';
import Input from '../forms/input.jsx';
import BufferedInputHOC from '../forms/buffered-input-hoc.jsx';
import styles from './paint-settings-modal.css';

/* eslint-disable react/no-multi-comp */

const BufferedInput = BufferedInputHOC(Input);

const messages = defineMessages({
    title: {
        defaultMessage: 'Paint Settings',
        description: 'Title of the paint settings modal',
        id: 'dm.paintSettingsModal.title'
    },
    help: {
        defaultMessage: 'Click for help',
        description: 'Hover text of help icon in the paint settings modal',
        id: 'dm.paintSettingsModal.help'
    }
});

function createArrow(direction, callback) {
    const path = direction === "left" ? "M 17 13 L 9 21 L 17 30" : "M 9 13 L 17 21 L 9 30";

    Blockly.WidgetDiv.DIV.insertAdjacentHTML(
      "beforeend",
      `
            <svg width="20px" height="40px" 
                 style="left: ${direction === "left" ? "calc(50% - 20px)" : "calc(50% + 20px)"}" 
                 class="blocklyTextShiftArrow">
                <path d="${path}" fill="none" stroke="#FF661A" stroke-width="2"></path>
            </svg>`
    );

    Blockly.WidgetDiv.DIV.lastChild.addEventListener("click", callback);

    return svg;
  }

const Header = props => (
    <div className={styles.header}>
        {props.children}
        <div className={styles.divider} />
    </div>
);
Header.propTypes = {
    children: PropTypes.node
};

const LearnMore = props => (
    <React.Fragment>
        {' '}
        <DocumentationLink {...props}>
            <FormattedMessage
                defaultMessage="Learn more."
                id="gui.alerts.cloudInfoLearnMore"
            />
        </DocumentationLink>
    </React.Fragment>
);

class UnwrappedSetting extends React.Component {
    constructor(props) {
        super(props);
        bindAll(this, [
            'handleClickHelp'
        ]);
        this.state = {
            helpVisible: false
        };
    }
    componentDidUpdate(prevProps) {
        if (this.props.active && !prevProps.active) {
            // eslint-disable-next-line react/no-did-update-set-state
            this.setState({
                helpVisible: true
            });
        }
    }
    handleClickHelp() {
        this.setState(prevState => ({
            helpVisible: !prevState.helpVisible
        }));
    }
    render() {
        return (
            <div
                className={classNames(styles.setting, {
                    [styles.active]: this.props.active
                })}
            >
                <div className={classNames(styles.label, {
                    [styles.labelUnsetHeight]: this.props.unsetHeight === true
                })}>
                    {this.props.primary}
                    <button
                        className={styles.helpIcon}
                        onClick={this.handleClickHelp}
                        title={this.props.intl.formatMessage(messages.help)}
                    />
                </div>
                {this.state.helpVisible && (
                    <div className={styles.detail}>
                        {this.props.help}
                        {this.props.slug && <LearnMore slug={this.props.slug} />}
                    </div>
                )}
                {this.props.secondary}
            </div>
        );
    }
}
UnwrappedSetting.propTypes = {
    intl: intlShape,
    active: PropTypes.bool,
    help: PropTypes.node,
    primary: PropTypes.node,
    secondary: PropTypes.node,
    slug: PropTypes.string
};
const Setting = injectIntl(UnwrappedSetting);

const BooleanSetting = ({ value, onChange, label, ...props }) => (
    <Setting
        {...props}
        active={value}
        primary={
            <label className={styles.label}>
                <FancyCheckbox
                    className={styles.checkbox}
                    checked={value}
                    onChange={onChange}
                />
                {label}
            </label>
        }
    />
);
BooleanSetting.propTypes = {
    onChange: PropTypes.func.isRequired,
    value: PropTypes.bool.isRequired,
    label: PropTypes.node.isRequired
};

const ColorSetting = ({ value, onInput, label, defaultValue, ...props }) => (
    <Setting
        {...props}
        active={value.toLowerCase() != defaultValue.toLowerCase()}
        primary={
            <label className={styles.label}>
                <input
                    type={"color"}
                    className={styles.colorIcon}
                    value={value}
                    onInput={onInput}
                />
                {label}
            </label>
        }
    />
);
ColorSetting.propTypes = {
    onInput: PropTypes.func.isRequired,
    value: PropTypes.string.isRequired,
    label: PropTypes.node.isRequired,
    defaultValue: PropTypes.string
};


const RoundedRectSeparate = props => (
    <BooleanSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Separate Rectangle and Rounded Rectangle tool"
                description="Rectangle tool setting"
                id="dm.paintSettingsModal.roundedRectSeparate"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="(Credits: JeremyGamer13) Adds a separate Rounded Rectangle tool like in earlier versions of PenguinMod and DinosaurMod. Does not remove the rounding option from the current rectangle tool."
                description="Rectangle tool setting help"
                id="dm.paintSettingsModal.roundedRectSeparateHelp"
            />
        }
    />
);

const SelectionBoxColor = props => (
    <ColorSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Selection box guide color"
                description="Selection box color setting"
                id="dm.paintSettingsModal.selectionBoxColor"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Changes the color of the gray selection box {resetSelectionBoxColor}"
                description="Selection box color help"
                id="dm.paintSettingsModal.selectionBoxColorHelp"
                values={{
                    resetSelectionBoxColor: (
                        <a
                            onClick={() => props.onResetSelectionBoxColor(null, null, false)}
                            tabIndex="0"
                        >
                            <FormattedMessage
                                defaultMessage="Click to reset the selection box color"
                                description="Selection box color help"
                                id="dm.paintSettingsModal.selectionBoxColorHelp.reset"
                            />
                        </a>
                    )
                }}
            />
        }
    />
);
SelectionBoxColor.propTypes = {
    onInput: PropTypes.func.isRequired,
    onResetSelectionBoxColor: PropTypes.func,
    value: PropTypes.string.isRequired,
    defaultValue: PropTypes.string
};

const BoundingBoxColor = props => (
    <ColorSetting
        {...props}
        label={
            <FormattedMessage
                defaultMessage="Bounding box guide color"
                description="Bounding box color setting"
                id="dm.paintSettingsModal.boundingBoxColor"
            />
        }
        help={
            <FormattedMessage
                // eslint-disable-next-line max-len
                defaultMessage="Changes the color of the blue bounding box {resetBoundingBoxColor}"
                description="Bounding box color help"
                id="dm.paintSettingsModal.boundingBoxColorHelp"
                values={{
                    resetBoundingBoxColor: (
                        <a
                            onClick={() => props.onResetBoundingBoxColor(null, null, false)}
                            tabIndex="0"
                        >
                            <FormattedMessage
                                defaultMessage="Click to reset the bounding box color"
                                description="Bounding box color help"
                                id="dm.paintSettingsModal.boundingBoxColorHelp.reset"
                            />
                        </a>
                    )
                }}
            />
        }
    />
);
BoundingBoxColor.propTypes = {
    onInput: PropTypes.func.isRequired,
    onResetBoundingBoxColor: PropTypes.func,
    value: PropTypes.string.isRequired,
    defaultValue: PropTypes.string
};

const ResetBoxColorOptions = ({ onResetBoxColorOptions }) => (
    <div className={styles.setting}>
        <div>
            <button
                onClick={onResetBoxColorOptions}
                className={styles.button}
            >
                <FormattedMessage
                    defaultMessage="Reset box colors"
                    description="Button in paint settings modal"
                    id="dm.paintSettingsModal.resetBoxColorOptions"
                />
            </button>
        </div>
    </div>
);
ResetBoxColorOptions.propTypes = {
    onResetBoxColorOptions: PropTypes.func
};

const AddColor = ({ onAddColor }) => (
    <div className={styles.setting}>
        <div>
            <button
                onClick={onAddColor}
                className={styles.button}
            >
                <FormattedMessage
                    defaultMessage="Add a new color"
                    description="First color palette button in paint settings modal"
                    id="dm.paintSettingsModal.addColor"
                />
            </button>
        </div>
    </div>
);
AddColor.propTypes = {
    onAddColor: PropTypes.func
};

const RemoveColor = ({ onRemoveColor }) => (
    <div className={styles.setting}>
        <div>
            <button
                onClick={onRemoveColor}
                className={styles.button}
            >
                <FormattedMessage
                    defaultMessage="Remove a color"
                    description="Second color palette button in paint settings modal"
                    id="dm.paintSettingsModal.removeColor"
                />
            </button>
        </div>
    </div>
);
RemoveColor.propTypes = {
    onRemoveColor: PropTypes.func
};

const PaintSettingsModalComponent = props => {
    let colorPaletteIcons = [];
    props.colorPalette.forEach(color => {
        if (typeof color.primary !== "undefined") {
            colorPaletteIcons.push(
                <div className={styles.colorPaletteSwatch}>
                    <input
                        type={"color"}
                        className={styles.colorPaletteButton}
                        defaultValue={color.primary}
                        onInput={onInput}
                    />
                </div>
            );
        }
    });
    return (
        <Modal
            className={styles.modalContent}
            onRequestClose={(...args) => {
                props.onClose(...args)
            }}
            contentLabel={props.intl.formatMessage(messages.title)}
            id="paintSettingsModal"
        >
            <Box className={styles.body}>
                <Header>
                    Tools
                </Header>
                <RoundedRectSeparate
                    value={!!props.roundedRectSeparate}
                    onChange={props.onRoundedRectSeparateChange}
                />
                <Header>
                    Colors
                </Header>
                <SelectionBoxColor
                    value={props.selectionBoxColor}
                    defaultValue={props.guideGreyColor}
                    onInput={props.onSelectionBoxColorChange}
                    onResetSelectionBoxColor={props.onResetSelectionBoxColor}
                />
                <BoundingBoxColor
                    value={props.boundingBoxColor}
                    defaultValue={props.guideBlueColor}
                    onInput={props.onBoundingBoxColorChange}
                    onResetBoundingBoxColor={props.onResetBoundingBoxColor}
                />
                <ResetBoxColorOptions
                    {...props}
                />
                {new URLSearchParams(location.search).has('livetests') && (
                    <React.Fragment>
                        <Header>
                            Color Palette
                        </Header>
                        <div
                            className={styles.colorPaletteButtonsRow}
                        >
                            <AddColor
                                {...props}
                            />
                            <RemoveColor
                                {...props}
                            />
                        </div>
                        <div id="gap" style={{ height: "1rem" }} />
                        <div
                            className={styles.colorPalette}
                        >
                            {colorPaletteIcons}
                        </div>
                    </React.Fragment>
                )}
            </Box>
        </Modal>
    );
};

PaintSettingsModalComponent.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,

    roundedRectSeparate: PropTypes.bool,
    onRoundedRectSeparateChange: PropTypes.func,

    selectionBoxColor: PropTypes.bool,
    onSelectionBoxColorChange: PropTypes.func,
    onResetSelectionBoxColor: PropTypes.func,

    boundingBoxColor: PropTypes.bool,
    onBoundingBoxColorChange: PropTypes.func,
    onResetBoundingBoxColor: PropTypes.func,

    onResetBoxColorOptions: PropTypes.func,

    colorPalette: PropTypes.object,
    onAddColor: PropTypes.func,
    onRemoveColor: PropTypes.func,

    guideBlueColor: PropTypes.string,
    guideGreyColor: PropTypes.string,
};

export default injectIntl(PaintSettingsModalComponent)