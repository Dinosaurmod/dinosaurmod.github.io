import classNames from 'classnames';
import PropTypes from 'prop-types';
import React, { useEffect, useState } from 'react';
import {FormattedMessage, defineMessages} from 'react-intl';
import {connect} from 'react-redux';

import check from './check.svg';
import dropdownCaret from './dropdown-caret.svg';
import {MenuItem, Submenu} from '../menu/menu.jsx';
import {openThemeMenu, themeMenuOpen, closeSettingsMenu} from '../../reducers/menus.js';
import lightModeIcon from './tw-sun.svg';
import darkModeIcon from './tw-moon.svg';
import amoledModeIcon from './tw-amoled.svg';
import styles from './settings-menu.css';

const options = defineMessages({
    ["light"]: {
        defaultMessage: 'Light',
        description: 'Option to change color scheme to light',
        id: 'tw.theme.lightMode'
    },
    ["dark"]: {
        defaultMessage: 'Dark',
        description: 'Option to change color scheme to dark',
        id: 'tw.theme.darkMode'
    },
    ["AMOLED"]: {
        defaultMessage: 'AMOLED',
        description: 'Option to change color scheme to AMOLED (This was taken from Penguinmod-Port)',
        id: 'tw.theme.amoledMode'
    }
});

const icons = {
    ["light"]: lightModeIcon,
    ["dark"]: darkModeIcon,
    ["AMOLED"]: amoledModeIcon
};

const ThemeMenuItem = props => (
    <MenuItem onClick={props.onClick}>
        <div className={styles.option}>
            <img
                className={classNames(styles.check, {[styles.selected]: props.isSelected})}
                width={15}
                height={12}
                src={check}
                draggable={false}
            />
            {!!props.hasIcon ? (
                <img
                    src={icons[props.id]}
                    draggable={false}
                    width={24}
                    height={24}
                />
            ) : null}
            <FormattedMessage {...options[props.id]} />
        </div>
    </MenuItem>
);

ThemeMenuItem.propTypes = {
    id: PropTypes.string,
    isSelected: PropTypes.bool,
    hasIcon: PropTypes.bool,
    onClick: PropTypes.func
};

const GuiThemeMenu = ({
    isOpen,
    isRtl,
    onChangeTheme,
    onOpen
}) => {
    const [theme, setTheme] = useState(localStorage.getItem("tw:theme") || "light");

    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === "tw:theme") {
                setTheme(e.newValue);
            }
        };
        window.addEventListener("storage", handleStorageChange);
        return () => window.removeEventListener("storage", handleStorageChange);
    }, []);

    const setNewTheme = (newTheme) => {
        setTheme(newTheme || localStorage.getItem("tw:theme") || "light");
    };

    return (
        <MenuItem expanded={isOpen}>
            <div
                className={styles.option}
                // eslint-disable-next-line react/jsx-no-bind
                onClick={onOpen}
            >
                <img
                    src={icons[theme]}
                    draggable={false}
                    width={24}
                    height={24}
                />
                <span className={styles.submenuLabel}>
                    <FormattedMessage
                        defaultMessage="Theme"
                        description="Label for menu to choose theme mode (eg. light, dark)"
                        id="tw.menuBar.theme"
                    />
                </span>
                <img
                    className={styles.expandCaret}
                    src={dropdownCaret}
                    draggable={false}
                />
            </div>
            <Submenu place={isRtl ? 'left' : 'right'}>
                {Object.keys(options).map(item => (
                    <ThemeMenuItem
                        key={item}
                        id={item}
                        isSelected={item == "custom" ? false : (localStorage.getItem("tw:theme") ?? "light") == item}
                        hasIcon={item == "custom" ? false : true}
                        // eslint-disable-next-line react/jsx-no-bind
                        onClick={() => {
                            onChangeTheme(item);
                            setNewTheme(item);
                            closeSettingsMenu();
                        }}
                    />
                ))}
            </Submenu>
        </MenuItem>
    )
};

GuiThemeMenu.propTypes = {
    isOpen: PropTypes.bool,
    isRtl: PropTypes.bool,
    onChangeTheme: PropTypes.func
};

const mapStateToProps = state => ({
    isOpen: themeMenuOpen(state),
    isRtl: state.locales.isRtl
});

const mapDispatchToProps = dispatch => ({
    onOpen: () => dispatch(openThemeMenu())
});

export default connect(
    mapStateToProps,
    mapDispatchToProps
)(GuiThemeMenu);