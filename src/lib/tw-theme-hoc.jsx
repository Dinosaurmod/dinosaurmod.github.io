import React from 'react';
import darkModeCSS from '!raw-loader!./tw-theme-dark.css';
import AMOLEDModeCSS from '!raw-loader!./tw-theme-amoled.css';
import CustomModeCSS from '!raw-loader!./tw-theme-custom.css';

const THEME_KEY = 'tw:theme';

const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
const amoledMediaQuery = window.matchMedia('(prefers-color-scheme: dark) and (prefers-contrast: more)');

export const getInitialDarkMode = () => {
    try {
        const item = localStorage.getItem(THEME_KEY);
        if (item !== null) {
            return item === 'dark' || item === 'AMOLED';
        }
    } catch (e) {
        // ignore
    }
    return darkMediaQuery.matches;
};

export const getInitialThemeMode = () => {
    try {
        const item = localStorage.getItem(THEME_KEY);
        if (item !== null) {
            return item;
        }
    } catch (e) {
        // ignore
    }
    if (amoledMediaQuery.matches) {
        return 'AMOLED';
    } else if (darkMediaQuery.matches) {
        return 'dark';
    } else {
        return 'light';
    }
};

const themeStylesheets = {
    'light': '',
    'dark': darkModeCSS,
    'AMOLED': AMOLEDModeCSS,
    'custom': CustomModeCSS,
}

const darkModeStylesheet = document.createElement('style');
darkModeStylesheet.textContent = darkModeCSS;

const AMOLEDModeStylesheet = document.createElement('style');
AMOLEDModeStylesheet.textContent = AMOLEDModeCSS;

const CustomModeStylesheet = document.createElement('style');
CustomModeStylesheet.textContent = CustomModeCSS;

const ThemeHOC = function (WrappedComponent) {
    class ThemeComponent extends React.Component {
        constructor (props) {
            super(props);
            this.handleQueryChange = this.handleQueryChange.bind(this);
            this.handleClickTheme = this.handleClickTheme.bind(this);
            this.state = {
                theme: getInitialThemeMode(),
                oldTheme: getInitialThemeMode()
            };
        }
        componentDidMount () {
            // media query does not have listeners in legacy edge
            if (darkMediaQuery.addEventListener) {
                darkMediaQuery.addEventListener('change', this.handleQueryChange);
            }
            this.updateTheme();
        }
        componentDidUpdate () {
            try {
                localStorage.setItem(THEME_KEY, this.state.theme);
            } catch (e) {
                // ignore
            }
            this.updateTheme();
        }
        componentWillUnmount () {
            // media query does not have listeners in legacy edge
            if (darkMediaQuery.removeEventListener) {
                darkMediaQuery.removeEventListener('change', this.handleQueryChange);
            }
        }
        updateTheme () {
            const theme = this.state.theme;
            // set the theme to dark for 'AMOLED' so everything doesn't get bright
            document.body.setAttribute('theme', (theme === 'dark' || theme === 'AMOLED') ? 'dark' : 'light');

            const oldStylesheet = document.querySelector('style#' + this.state.oldTheme)
            if (oldStylesheet && oldStylesheet.parentNode) {
                oldStylesheet.parentNode.removeChild(oldStylesheet);
            }
            this.setState(state => ({
                oldTheme: theme
            }));

            if (themeStylesheets[this.state.theme] === '') return;
            
            const newStylesheet = document.createElement('style');
            newStylesheet.id = this.state.theme;
            newStylesheet = themeStylesheets[this.state.theme];

            // Append at the start of <body> we override scratch-gui styles in <head>
            // but are overridden by addon styles at the end of <body>
            if (!newStylesheet.parentNode) {
                document.body.insertBefore(newStylesheet, document.body.firstChild);
            }
        }
        handleQueryChange () {
            this.setState({
                theme: darkMediaQuery.matches ? getInitialThemeMode() : 'light'
            });
        }
        handleClickTheme (theme) {
            this.setState(state => ({
                theme: theme
            }));
        }
        render () {
            return (
                <WrappedComponent
                    onClickTheme={this.handleClickTheme}
                    isDark={this.state.theme === 'dark' || this.state.theme === 'AMOLED'}
                    {...this.props}
                />
            );
        }
    }
    return ThemeComponent;
};

export {
    ThemeHOC as default
};
