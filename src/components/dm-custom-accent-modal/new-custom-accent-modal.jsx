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
import SavedAccentTemplate, {CUSTOM_ACCENTS_KEY, SELECTED_CUSTOM_ACCENT_KEY, emptyAccentTemplate} from './saved-accent-template.js';
import {hasChromium157FilePickerBug} from '../../lib/tw-file-system-access';

/* eslint-disable react/no-multi-comp */

const BufferedInput = BufferedInputHOC(Input);

const messages = defineMessages({
    title: {
        defaultMessage: 'Custom Accents',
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

const CustomAccentComponent = props => (
    <div
        className={classNames(styles.divStretchy, styles.changeOnHover)}
        style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
        }}
        onClick={() => {props.onActivated(props)}}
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
                onClick={() => {props.onEditClicked(props)}}
            >
                <img
                    src={editIcon}
                    draggable={"false"}
                />
            </div>
            <div
                className={classNames(styles.iconButton)}
                type={"delete"}
                onClick={() => {props.onDeleteClicked(props.name, true)}}
            >
                <img
                    src={deleteIcon}
                    draggable={"false"}
                />
            </div>
        </div>
    </div>
);

CustomAccentComponent.propTypes = {
    name: PropTypes.string,
    primaryColor: PropTypes.string,
    primaryColorDark: PropTypes.string,
    onEditClicked: PropTypes.func.isRequired,
    onDeleteClicked: PropTypes.func.isRequired,
    onActivated: PropTypes.func.isRequired
};

const getTemplateCustomAccentComponent = function (name, primaryColor, primaryColorDark, enabled, functions, customAccentsArray, setCustomAccentsArray, setCurrentAccent, updateUI) {
    return (<CustomAccentComponent
        name={name}
        primaryColor={primaryColor}
        primaryColorDark={primaryColorDark}
        /*initialEnabled={enabled}*/
        onEditClicked={(props, isOn) => {
            functions[0](
                SavedAccentTemplate(props.name, {
                    primaryColor: props.primaryColor,
                    primaryColorDark: props.primaryColorDark,
                }, isOn)
            );
            functions[1](true);
            functions[2](true);
            updateUI();
        }}
        onDeleteClicked={(name, includeAccent) => {
            functions[3](name, includeAccent);
            updateUI();
        }}
        onActivated={(props) => {
            let enabledList = [];
            let newAccentArray = customAccentsArray;
            let isOn;
            newAccentArray.forEach(child => {
                // console.log(child)
                if (child.enabled === true && child.name !== props.name) enabledList.push(child);
                if (child.name === props.name) {
                    child.enabled = !(child.enabled ?? false);
                    isOn = child;
                } else {
                    child.enabled = false;
                }
            });
            // console.log(enabledList, newAccentArray, isOn)
            if (!!isOn.enabled) {
                functions[4]({
                    primaryColor: props.primaryColor,
                    primaryColorDark: props.primaryColorDark
                });
                setCurrentAccent(isOn.name);
            } else {
                if (enabledList.length === 0) {
                    functions[5]();
                    setCurrentAccent(null);
                };
            }
            setCustomAccentsArray(newAccentArray);
            updateUI();
        }}
    />);
}

const setRef = function (ref, value) {
    let previousValue = ref.current;
    if (typeof value === 'function') {
        ref.current = value(previousValue);
    } else {
        ref.current = value;
    }
};

const CustomAccentModalComponent = function (props) {
    const [, forceUpdate_] = useState(0);
    const customAccentComponents = useRef([]);
    const customAccentsArray = useRef(JSON.parse(localStorage.getItem(CUSTOM_ACCENTS_KEY) ?? "[]") ?? []);
    const isNewAccUIOpen = useRef(false);
    const setCustomAccentComponents = (value) => {setRef(customAccentComponents, value)};
    const setCustomAccentsArray = (value) => {setRef(customAccentsArray, value)};
    const setIsNewAccUIOpen = (value) => {setRef(isNewAccUIOpen, value)};

    const currentAccent = useRef(localStorage.getItem(SELECTED_CUSTOM_ACCENT_KEY) ?? null);
    const isEditing = useRef(false);
    const existingAccentProps = useRef(emptyAccentTemplate);
    const setCurrentAccent = (value) => {setRef(currentAccent, value)};
    const setEditing = (value) => {setRef(isEditing, value)};
    const setExistingAccentProps = (value) => {setRef(existingAccentProps, value)};
    const hasMounted = useRef(true);

    function updateUI() {
        forceUpdate_(t => t + 1);
    }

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
        customAccentsArray.current.forEach(child => {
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
                    customAccentsArray.current,
                    setCustomAccentsArray,
                    setCurrentAccent,
                    updateUI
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
            customAccentsArray.current.forEach(child => {
                addToUI(
                    getTemplateCustomAccentComponent(
                        child.name,
                        child.colors.primary,
                        child.colors.primaryDark,
                        child.enabled,
                        [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                        customAccentsArray.current,
                        setCustomAccentsArray,
                        setCurrentAccent,
                        updateUI
                    )
                )
                if (!!child.enabled) setCurrentAccent(child.name);
            });
            updateUI();
            return;
        }
        localStorage.setItem(CUSTOM_ACCENTS_KEY, JSON.stringify(customAccentsArray.current));
    }, [customAccentsArray.current]);

    useEffect(() => {
        if (!!hasMounted.current) {
            hasMounted.current = false;
            return;
        }
        localStorage.setItem(SELECTED_CUSTOM_ACCENT_KEY, currentAccent.current);
    }, [currentAccent.current]);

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
            {!isNewAccUIOpen.current && (
                <Box className={styles.body}>
                    {/*<Header>
                        The Custom Accent System is currently being rebuilt from the ground up since it had a lot of issues before. (There may be bugs that can cause the editor to break!)
                    </Header>*/}
                    <Header>
                        Current Custom Accent: {currentAccent.current || "none"}
                    </Header>
                    <div
                        className={styles.buttonStretchy}
                        onClick={() => {
                            setIsNewAccUIOpen(true); 
                            updateUI();
                        }}
                    >
                        Create new Accent
                    </div>
                    <Header>
                        Saved Accents:
                    </Header>
                    <Gap
                        height="18px"
                    />
                    <div>{customAccentComponents.current}</div>
                    {customAccentComponents.current.length === 0 && <div className={styles.nothingText}>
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
            {!!isNewAccUIOpen.current && (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        
                        const form = e.target;
                        const formData = new FormData(form);
                        const formJson = Object.fromEntries(formData.entries());

                        setIsNewAccUIOpen(false);
                        if (isEditing.current === true) {
                            setEditing(false);
                            removeFromUIwithName(existingAccentProps.current.name);
                            setExistingAccentProps(emptyAccentTemplate);
                            addToUI(
                                getTemplateCustomAccentComponent(
                                    formJson.nameInput,
                                    formJson.colorInput,
                                    formJson.colorInput2,
                                    false,
                                    [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                                    customAccentsArray.current,
                                    setCustomAccentsArray,
                                    setCurrentAccent,
                                    updateUI
                                ),
                                SavedAccentTemplate(formJson.nameInput, {
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2,
                                }, false)
                            );
                        } else {
                            addToUI(
                                getTemplateCustomAccentComponent(
                                    formJson.nameInput,
                                    formJson.colorInput,
                                    formJson.colorInput2,
                                    false,
                                    [setExistingAccentProps, setIsNewAccUIOpen, setEditing, removeFromUIwithName, props.onActivated, props.onDeactivated, setCustomAccentComponents],
                                    customAccentsArray.current,
                                    setCustomAccentsArray,
                                    setCurrentAccent,
                                    updateUI
                                ),
                                SavedAccentTemplate(formJson.nameInput, {
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2,
                                }, false)
                            );
                        }
                        updateUI();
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
                            {isEditing.current ? "Edit Accent: " + existingAccentProps.current.name : "Create Accent"}
                        </h2> 
                        <Header>
                            Name:
                        </Header>
                        <input
                            type={"text"}
                            className={styles.inputStretchy}
                            name={"nameInput"}
                            defaultValue={isEditing.current ? existingAccentProps.current.name : ""}
                        />
                        <Header>
                            Primary Color:
                        </Header>
                        <input
                            type={"color"}
                            name={"colorInput"}
                            className={styles.accentIconOuter}
                            defaultValue={isEditing.current ? existingAccentProps.current.colors.primary : ""}
                        />
                        <Header>
                            Primary Color (Dark Mode):
                        </Header>
                        <input
                            type={"color"}
                            name={"colorInput2"}
                            className={styles.accentIconOuter}
                            defaultValue={isEditing.current ? existingAccentProps.current.colors.primaryDark : ""}
                        />
                        {/*<React.Fragment>
                            <Header>
                                Automatically enable it after creation?:
                            </Header>
                            <input
                                type={"checkbox"}
                                name={"enableInput"}
                                defaultChecked={false}
                            />
                        </React.Fragment>*/}
                    </Box>
                    <Box className={classNames(styles.buttonRow, styles.buttonsBackground)}>
                        <button
                            className={styles.cancelButton}
                            onClick={() => {
                                setIsNewAccUIOpen(false);
                                setEditing(false);
                                setExistingAccentProps(emptyAccentTemplate);
                                updateUI();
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