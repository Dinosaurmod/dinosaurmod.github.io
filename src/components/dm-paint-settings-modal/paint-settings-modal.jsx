import { defineMessages, FormattedMessage, intlShape, injectIntl } from 'react-intl';
import PropTypes from 'prop-types';
import React, { useState } from 'react';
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

const BooleanSetting = ({ value, onChange, label, refreshUI, ...props }) => (
    <Setting
        {...props}
        active={value}
        primary={
            <label className={styles.label}>
                <FancyCheckbox
                    className={styles.checkbox}
                    checked={value}
                    onChange={(e) => onChange(e, refreshUI)}
                />
                {label}
            </label>
        }
    />
);
BooleanSetting.propTypes = {
    onChange: PropTypes.func.isRequired,
    value: PropTypes.bool.isRequired,
    label: PropTypes.node.isRequired,
    refreshUI: PropTypes.func
};

const ColorSetting = ({ value, onInput, label, defaultValue, refreshUI, ...props }) => (
    <Setting
        {...props}
        active={value !== defaultValue}
        primary={
            <label className={styles.label}>
                <input
                    type={"color"}
                    className={styles.colorIcon}
                    defaultValue={value}
                    onInput={(e) => onInput(e, refreshUI)}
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
    defaultValue: PropTypes.string,
    refreshUI: PropTypes.func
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
                defaultMessage="(Credits: JeremyGamer13) Adds a seperate Rounded Rectangle tool like in earlier versions of PenguinMod and DinosaurMod. Does not remove the rounding option from the current rectangle tool."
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
                            onClick={() => props.onResetSelectionBoxColor(null, props.refreshUI, false)}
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
    defaultValue: PropTypes.string,
    refreshUI: PropTypes.func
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
                            onClick={() => props.onResetBoundingBoxColor(null, props.refreshUI, false)}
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
    defaultValue: PropTypes.string,
    refreshUI: PropTypes.func
};

const ResetBoxColorOptions = ({ onResetBoxColorOptions, refreshUI }) => (
    <div className={styles.setting}>
        <div>
            <button
                onClick={(e) => onResetBoxColorOptions(e, refreshUI)}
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
    onResetBoxColorOptions: PropTypes.func,
    refreshUI: PropTypes.func
};

const PaintSettingsModalComponent = props => {
    const [_, setTick] = useState(0);

    function refreshUI() {
        setTick(e => e + 1);
    }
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
                    value={props.roundedRectSeparate}
                    onChange={props.onRoundedRectSeparateChange}
                    refreshUI={refreshUI}
                />
                <Header>
                    Colors
                </Header>
                <SelectionBoxColor
                    value={props.selectionBoxColor}
                    defaultValue={props.guideGreyColor}
                    onInput={props.onSelectionBoxColorChange}
                    onResetSelectionBoxColor={props.onResetSelectionBoxColor}
                    refreshUI={refreshUI}
                />
                <BoundingBoxColor
                    value={props.boundingBoxColor}
                    defaultValue={props.guideBlueColor}
                    onInput={props.onBoundingBoxColorChange}
                    onResetBoundingBoxColor={props.onResetBoundingBoxColor}
                    refreshUI={refreshUI}
                />
                <ResetBoxColorOptions
                    {...props}
                    refreshUI={refreshUI}
                />
            </Box>
        </Modal>
    );
}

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

    guideBlueColor: PropTypes.string,
    guideGreyColor: PropTypes.string
};

export default injectIntl(PaintSettingsModalComponent)