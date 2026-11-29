// i'm remaking the code of the custom accent modal since it's not coded very well
import { defineMessages, FormattedMessage, intlShape, injectIntl } from 'react-intl';
import PropTypes from 'prop-types';
import React, { useState, useEffect, useRef } from 'react';
import classNames from 'classnames';
import bindAll from 'lodash.bindall';
import Box from '../box/box.jsx';
import Modal from '../../containers/modal.jsx';
import FancyCheckbox from '../tw-fancy-checkbox/checkbox.jsx';
import Input from '../forms/input.jsx';
import BufferedInputHOC from '../forms/buffered-input-hoc.jsx';
import styles from './custom-accent-modal.css';

import editIcon from './edit.svg';
import deleteIcon from './delete.svg';

import {isUnsupported} from './unsupported-browsers.js';
import SavedAccentTemplate, {CUSTOM_ACCENTS_KEY, emptyAccentTemplate} from './saved-accent-template.js';
import {hasChromium157FilePickerBug} from '../../lib/tw-file-system-access';

/* eslint-disable react/no-multi-comp */

const BufferedInput = BufferedInputHOC(Input);

const messages = defineMessages({
    title: {
        defaultMessage: 'Custom Accents (Beta)',
        description: 'Title of the custom accents modal',
        id: 'dm.customAccentModal.title'
    },
    help: {
        defaultMessage: 'Click for help',
        description: 'Hover text of help icon in the custom accents modal',
        id: 'dm.customAccentModal.help'
    }
});

const Gap = props => (
    <div
        className={styles.gap}
        style={{
            height: props.height
        }}
    />
);
Gap.propTypes = {
    height: PropTypes.string
};

const Header = props => (
    <div className={styles.header}>
        {props.children}
        <div className={styles.divider} />
    </div>
);
Header.propTypes = {
    children: PropTypes.node
};

const CustomAccentComponent = props => {
    let customAccentsArray;
    let otherInitialEnabled;
    customAccentsArray = JSON.parse(localStorage.getItem(CUSTOM_ACCENTS_KEY) ?? "[]") ?? [];
    customAccentsArray.forEach(child => {
        if (child.name !== props.name) return;
        otherInitialEnabled = child.enabled;
    });

    const [isEnabled, setEnabled] = useState(props.initialEnabled ?? otherInitialEnabled ?? false);

    useEffect(() => {
        customAccentsArray = JSON.parse(localStorage.getItem(CUSTOM_ACCENTS_KEY) ?? "[]") ?? [];
        customAccentsArray.forEach(child => {
            if (child.name !== props.name) return;
            setEnabled(child.enabled);
        });
        return;
    }, [localStorage.getItem(CUSTOM_ACCENTS_KEY)]);
    
    return (
        <div
            className={classNames(styles.divStretchy, 
                !!isEnabled ? styles.enabledAccent : styles.changeOnHover
            )}
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}
            onClick={() => {props.onActivated(props, isEnabled, setEnabled)}}
        >
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
            }}>
                <div
                    className={styles.accentIconOuter}
                    style={{
                        backgroundColor: props.primaryColor ?? `#000000`
                    }}
                />
                <span style={{ lineHeight: '32px' }}>{props.name}</span>
            </div>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                alignItems: 'flex-end',
                flexShrink: '0'
            }}>
                <div
                    className={classNames(styles.iconButton)}
                    type={"edit"}
                    onClick={() => {props.onEditClicked(props, isEnabled)}}
                >
                    <img
                        src={editIcon}
                        draggable={"false"}
                    />
                </div>
                <div
                    className={classNames(styles.iconButton)}
                    type={"delete"}
                    onClick={() => {props.onDeleteClicked(props.name)}}
                >
                    <img
                        src={deleteIcon}
                        draggable={"false"}
                    />
                </div>
            </div>
        </div>
    );
};

CustomAccentComponent.propTypes = {
    name: PropTypes.string,
    primaryColor: PropTypes.string,
    primaryColorDark: PropTypes.string,
    initialEnabled: PropTypes.bool,
    onEditClicked: PropTypes.func.isRequired,
    onDeleteClicked: PropTypes.func.isRequired,
    onActivated: PropTypes.func.isRequired
};

const getTemplateCustomAccentComponent = function (name, primaryColor, primaryColorDark, enabled, functions, customAccentsArray, setCustomAccentsArray) {
    let enabledList = [];

    return (<CustomAccentComponent
        name={name}
        primaryColor={primaryColor}
        primaryColorDark={primaryColorDark}
        initialEnabled={enabled}
        onEditClicked={(props, isOn) => {
            functions[0](
                SavedAccentTemplate(props.name, {
                    primaryColor: props.primaryColor,
                    primaryColorDark: props.primaryColorDark,
                }, isOn)
            );
            functions[1](true);
            functions[2](true);
        }}
        onDeleteClicked={functions[3]}
        onActivated={(props, isOn, setEnabled) => {
            let newAccentArray = customAccentsArray;
            let chosenChild;
            newAccentArray.forEach(child => {
                if (child.enabled === true && child.name !== props.name) enabledList.push(child);
                child.enabled = false;
                if (child.name === props.name) {
                    child.enabled = !Boolean(isOn);
                    chosenChild = child;
                }
            });
            functions[6]((prev) => {
                prev.forEach(child => {
                    if (child.props.name === props.name) return;
                    child.props.initialEnabled = false;
                });
            });
            if (!!chosenChild.enabled) {
                functions[4]({
                    primaryColor: props.primaryColor,
                    primaryColorDark: props.primaryColorDark
                });
                setEnabled(true);
            } else {
                console.log(enabledList) //debug
                if (enabledList.length === 0) {
                    functions[5]();
                }
                setEnabled(false);
            }
            setCustomAccentsArray(newAccentArray);
        }}
    />);
}

const CustomAccentModalComponent = function (props) {
    const [customAccentComponents, setCustomAccentComponents] = useState([]);
    const [customAccentsArray, setCustomAccentsArray] = useState(JSON.parse(localStorage.getItem(CUSTOM_ACCENTS_KEY) ?? "[]") ?? []);
    const [isNewAccUIOpen, setIsNewAccUIOpen] = useState(false);
    const [isEditing, setEditing] = useState(false);
    const [existingAccentProps, setExistingAccentProps] = useState(emptyAccentTemplate);
    const hasMounted = useRef(true);

    function addToUI(node, accent) {
        setCustomAccentComponents((prev) => [...prev, node]);
        if (accent) setCustomAccentsArray((prev) => [...prev, accent]);
    }

    function removeFromUIwithName(name, includeAccent = true) {
        setCustomAccentComponents((prev) =>
            prev.filter((child) => child.props.name !== name)
        );
        if (!!includeAccent) {
            setCustomAccentsArray((prev) =>
                prev.filter((child) => child.name !== name)
            );
        };
    }

    function reloadComponents(newSet) {
        customAccentsArray.forEach(child => {
            removeFromUIwithName(child.name)
        });
        newSet.forEach(child => {
            addToUI(
                getTemplateCustomAccentComponent(
                    child.name,
                    child.colors.primary,
                    child.colors.primaryDark,
                    child.enabled,
                    [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                    customAccentsArray,
                    setCustomAccentsArray
                ),
                SavedAccentTemplate(child.name, {
                    primaryColor: child.colors.primary,
                    primaryColorDark: child.colors.primaryDark,
                }, child.enabled)
            )
        });
    }

    useEffect(() => {
        if (!!hasMounted.current) {
            hasMounted.current = false;
            customAccentsArray.forEach(child => {
                addToUI(
                    getTemplateCustomAccentComponent(
                        child.name,
                        child.colors.primary,
                        child.colors.primaryDark,
                        child.enabled,
                        [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                        customAccentsArray,
                        setCustomAccentsArray
                    )
                )
            });
            return;
        }
        localStorage.setItem(CUSTOM_ACCENTS_KEY, JSON.stringify(customAccentsArray));
    }, [customAccentsArray]);

    return (
        <Modal
            className={styles.modalContent}
            onRequestClose={(...args) => {
                //localStorage.setItem(CUSTOM_ACCENTS_KEY, JSON.stringify(customAccentComponents2))
                props.onClose(...args)
            }}
            contentLabel={props.intl.formatMessage(messages.title)}
            id="customAccentModal"
        >
            {!isNewAccUIOpen && (
                <Box className={styles.body}>
                    <Header>
                        The Custom Accent System is currently being rebuilt from the ground up since it had a lot of issues before. (There may be bugs that can cause the editor to break!)
                    </Header>
                    <div
                        className={styles.buttonStretchy}
                        onClick={() => {setIsNewAccUIOpen(true)}}
                    >
                        Create new Accent
                    </div>
                    <Header>
                        Saved Accents:
                    </Header>
                    <Gap
                        height="18px"
                    />
                    <div>{customAccentComponents}</div>
                    {customAccentComponents.length === 0 && <div className={styles.nothingText}>
                        You currently have no saved accents.
                    </div>}
                    {/*<CustomAccentComponent
                        name="*Name* (Accent 1)"
                        primaryColor="#757575"
                        onEditClicked={props.onEditClicked}
                        onDeleteClicked={props.onDeleteClicked}
                    />
                    <CustomAccentComponent
                        name="*Name* (Accent 2)"
                        primaryColor="#83da65"
                        onEditClicked={props.onEditClicked}
                        onDeleteClicked={props.onDeleteClicked}
                    />*/}
                    {hasChromium157FilePickerBug() ? (
                        <div className={styles.nothingText}>
                            The 'showOpenFilePicker' function/dialog, which is required to import Accents, may be broken in your browser. (Chromium 157)
                        </div>
                    ) : (<Gap
                        height="0.01px"
                    />)}
                    {isUnsupported() ? (
                        <div className={styles.nothingText}>
                            Your browser does not support the 'showOpenFilePicker' function, which is required to import Accents.
                        </div>
                    ) : (
                            <div
                                style={{
                                    display: "flex",
                                    gap: "8px"
                                }}
                            >
                                <button
                                    onClick={props.onExportAccents}
                                    className={styles.button}
                                >
                                    <FormattedMessage
                                        defaultMessage="Export Accents"
                                        description="Button in custom accents modal"
                                        id="dm.customAccentsModal.exportAccents"
                                    />
                                </button>
                                <button
                                    onClick={() => {props.onImportAccents(reloadComponents)}}
                                    className={styles.button}
                                >
                                    <FormattedMessage
                                        defaultMessage="Import Accents"
                                        description="Button in custom accents modal"
                                        id="dm.customAccentsModal.importAccents"
                                    />
                                </button>
                            </div>
                        )
                    }
                </Box>
            )}
            {!!isNewAccUIOpen && (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        
                        const form = e.target;
                        const formData = new FormData(form);
                        const formJson = Object.fromEntries(formData.entries());

                        setIsNewAccUIOpen(false);
                        if (isEditing === true) {
                            setEditing(false);
                            removeFromUIwithName(existingAccentProps.name);
                            setExistingAccentProps(emptyAccentTemplate);
                            addToUI(
                                getTemplateCustomAccentComponent(
                                    formJson.nameInput,
                                    formJson.colorInput,
                                    formJson.colorInput2,
                                    formJson.enableInput,
                                    [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                                    customAccentsArray,
                                    setCustomAccentsArray
                                ),
                                SavedAccentTemplate(formJson.nameInput, {
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2,
                                }, formJson.enableInput)
                            );
                        } else {
                            addToUI(
                                getTemplateCustomAccentComponent(
                                    formJson.nameInput,
                                    formJson.colorInput,
                                    formJson.colorInput2,
                                    formJson.enableInput,
                                    [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                                    customAccentsArray,
                                    setCustomAccentsArray
                                ),
                                SavedAccentTemplate(formJson.nameInput, {
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2,
                                }, formJson.enableInput)
                            );
                        }
                    }}
                    className={styles.buttonsBackground}
                >
                    <Box className={styles.body}>
                        {/*<Header>
                            There's nothing here yet.
                        </Header>
                        <div
                            className={styles.buttonStretchy}
                            onClick={() => {setIsNewAccUIOpen(false)}}
                        >
                            Click here to go back
                        </div>*/}
                        <h2>
                            {isEditing ? "Edit Accent: " + existingAccentProps.name : "Create Accent"}
                        </h2> 
                        <Header>
                            Name:
                        </Header>
                        <input
                            type={"text"}
                            className={styles.inputStretchy}
                            name={"nameInput"}
                            defaultValue={isEditing ? existingAccentProps.name : ""}
                        />
                        <Header>
                            Primary Color:
                        </Header>
                        <input
                            type={"color"}
                            name={"colorInput"}
                            className={styles.accentIconOuter}
                            defaultValue={isEditing ? existingAccentProps.colors.primary : ""}
                        />
                        <Header>
                            Primary Color (Dark Mode):
                        </Header>
                        <input
                            type={"color"}
                            name={"colorInput2"}
                            className={styles.accentIconOuter}
                            defaultValue={isEditing ? existingAccentProps.colors.primaryDark : ""}
                        />
                        <React.Fragment>
                            <Header>
                                Automatically enable it after creation?:
                            </Header>
                            <input
                                type={"checkbox"}
                                name={"enableInput"}
                                defaultChecked={false}
                            />
                        </React.Fragment>
                    </Box>
                    <Box className={classNames(styles.buttonRow, styles.buttonsBackground)}>
                        <button
                            className={styles.cancelButton}
                            onClick={() => {
                                setIsNewAccUIOpen(false);
                                setEditing(false);
                                setExistingAccentProps(emptyAccentTemplate);
                            }}
                        >
                            <FormattedMessage
                                defaultMessage="Cancel"
                                description="Label for button to cancel custom procedure edits"
                                id="gui.customProcedures.cancel"
                            />
                        </button>
                        <button
                            className={styles.okButton}
                            type={"submit"}
                        >
                            <FormattedMessage
                                defaultMessage="OK"
                                description="Label for button to save new custom procedure"
                                id="gui.customProcedures.ok"
                            />
                        </button>
                    </Box>
                </form>
            )}
        </Modal>
    )
};

CustomAccentModalComponent.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
    onActivated: PropTypes.func.isRequired,
    onDeactivated: PropTypes.func.isRequired,
    onExportAccents: PropTypes.func.isRequired,
    onImportAccents: PropTypes.func.isRequired,
};

export default injectIntl(CustomAccentModalComponent)