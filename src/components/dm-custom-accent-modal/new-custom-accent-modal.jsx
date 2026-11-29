// i'm remaking the code of the custom accent modal since it's not coded very well
import { defineMessages, FormattedMessage, intlShape, injectIntl } from 'react-intl';
import PropTypes from 'prop-types';
import React, { useState, useEffect } from 'react';
import classNames from 'classnames';
import Box from '../box/box.jsx';
import Modal from '../../containers/modal.jsx';
import styles from './custom-accent-modal.css';

import editIcon from './edit.svg';
import deleteIcon from './delete.svg';

import {isUnsupported} from './unsupported-browsers.js';
import SavedAccentTemplate, {CUSTOM_ACCENTS_KEY, SELECTED_CUSTOM_ACCENT_KEY, emptyAccentTemplate} from './saved-accent-template.js';
import {hasChromium157FilePickerBug} from '../../lib/tw-file-system-access';

/* eslint-disable react/no-multi-comp */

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
                onClick={(e) => {
                    e.stopPropagation();
                    props.onEditClicked(props);
                }}
            >
                <img
                    src={editIcon}
                    draggable={"false"}
                />
            </div>
            <div
                className={classNames(styles.iconButton)}
                type={"delete"}
                onClick={(e) => {
                    e.stopPropagation();
                    props.onDeleteClicked(props.name, true);
                }}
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
    enabled: PropTypes.bool,
    onEditClicked: PropTypes.func.isRequired,
    onDeleteClicked: PropTypes.func.isRequired,
    onActivated: PropTypes.func.isRequired
};

const getTemplateCustomAccentComponent = function (name, primaryColor, primaryColorDark, enabled, functions, setCustomAccentsArray, setCurrentAccent) {
    return (<CustomAccentComponent
        key={name}
        name={name}
        primaryColor={primaryColor}
        primaryColorDark={primaryColorDark}
        enabled={enabled}
        onEditClicked={(props) => {
            functions[0](
                SavedAccentTemplate(props.name, {
                    primaryColor: props.primaryColor,
                    primaryColorDark: props.primaryColorDark,
                }, props.enabled)
            );
            functions[1](true);
            functions[2](true);
        }}
        onDeleteClicked={(Name) => {
            functions[3](Name);
        }}
        onActivated={(props) => {
            const shouldEnable = !enabled;

            setCustomAccentsArray(prev =>
                prev.map(child => ({
                    ...child,
                    enabled: child.name === name ? shouldEnable : false
                }))
            );

            if (shouldEnable) {
                functions[4]({
                    primaryColor,
                    primaryColorDark
                });

                setCurrentAccent(props.name);
            } else {
                functions[5]();
                setCurrentAccent(null);
            }
        }}
    />);
}

const CustomAccentModalComponent = function (props) {
    const [customAccentsArray, setCustomAccentsArray] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem(CUSTOM_ACCENTS_KEY) ?? "[]"
            );

            return Array.isArray(saved) ? saved : [];
        } catch {
            return [];
        }
    });

    const [currentAccent, setCurrentAccent] = useState(
        () => localStorage.getItem(SELECTED_CUSTOM_ACCENT_KEY) || null
    );
    
    const [isNewAccUIOpen, setIsNewAccUIOpen] = useState(false);
    const [isEditing, setEditing] = useState(false);
    const [existingAccentProps, setExistingAccentProps] = useState(emptyAccentTemplate);

    function addAccent(accent) {
        setCustomAccentsArray(prev => [...prev, accent]);
    }

    function removeAccent(name) {
        const removedAccent = customAccentsArray.find(
            accent => accent.name === name
        );

        setCustomAccentsArray(prev =>
            prev.filter(accent => accent.name !== name)
        );

        if (currentAccent === name) {
            props.onDeactivated();
            setCurrentAccent(null);
        }
    }

    function reloadComponents(newSet) {
        const activeAccent = newSet.find(accent => accent.enabled === true);

        const nSet = newSet.map(accent => ({
            ...accent,
            enabled: accent === activeAccent
        }));

        setCustomAccentsArray(nSet);

        if (activeAccent) {
            props.onActivated({
                primaryColor: activeAccent.colors.primary,
                primaryColorDark: activeAccent.colors.primaryDark
            });

            setCurrentAccent(activeAccent.name);
        } else {
            props.onDeactivated();
            setCurrentAccent(null);
        }
    }

    useEffect(() => {
        localStorage.setItem(CUSTOM_ACCENTS_KEY, JSON.stringify(customAccentsArray));
    }, [customAccentsArray]);

    useEffect(() => {
        if (currentAccent === null) {
            localStorage.removeItem(SELECTED_CUSTOM_ACCENT_KEY);
        } else {
            localStorage.setItem(
                SELECTED_CUSTOM_ACCENT_KEY,
                currentAccent
            );
        }
    }, [currentAccent]);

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
                    {/*<Header>
                        The Custom Accent System is currently being rebuilt from the ground up since it had a lot of issues before. (There may be bugs that can cause the editor to break!)
                    </Header>*/}
                    <Header>
                        Current Custom Accent: {currentAccent || "none"}
                    </Header>
                    <div
                        className={styles.buttonStretchy}
                        onClick={() => {
                            setIsNewAccUIOpen(true);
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
                    <div>
                        {customAccentsArray.map(accent =>
                            getTemplateCustomAccentComponent(
                                accent.name,
                                accent.colors.primary,
                                accent.colors.primaryDark,
                                accent.enabled,
                                [
                                    setExistingAccentProps,
                                    setIsNewAccUIOpen,
                                    setEditing,
                                    removeAccent,
                                    props.onActivated,
                                    props.onDeactivated
                                ],
                                setCustomAccentsArray,
                                setCurrentAccent
                            )
                        )}
                    </div>
                    {customAccentsArray.length === 0 && <div className={styles.nothingText}>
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

                        const oldName = isEditing ? existingAccentProps.name : null;

                        const nameExists = customAccentsArray.some(
                            accent =>
                                accent.name === formJson.nameInput &&
                                accent.name !== oldName
                        );

                        const nameInput = nameExists ? formJson.nameInput + ' (duplicated)' : formJson.nameInput;

                        setIsNewAccUIOpen(false);
                        if (isEditing) {
                            const wasEnabled = existingAccentProps.enabled;

                            const updatedAccent = SavedAccentTemplate(nameInput, {
                                primaryColor: formJson.colorInput,
                                primaryColorDark: formJson.colorInput2
                            }, wasEnabled);

                            setCustomAccentsArray(prev =>
                                prev.map(accent =>
                                    accent.name === oldName ? updatedAccent : accent
                                )
                            );

                            if (wasEnabled) {
                                props.onActivated({
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2
                                });
                            }

                            if (currentAccent === oldName) {
                                setCurrentAccent(nameInput);
                            }

                            setEditing(false);
                            setExistingAccentProps(emptyAccentTemplate);
                        } else {
                            addAccent(
                                SavedAccentTemplate(nameInput, {
                                    primaryColor: formJson.colorInput,
                                    primaryColorDark: formJson.colorInput2,
                                }, false)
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
                            type="button"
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