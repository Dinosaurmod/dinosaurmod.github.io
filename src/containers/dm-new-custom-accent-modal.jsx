import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, injectIntl, intlShape} from 'react-intl';
import bindAll from 'lodash.bindall';
import {connect} from 'react-redux';
import {closeCustomAccentModal} from '../reducers/modals';
import {setAccent} from '../reducers/accent';
import CustomAccentModalComponent from '../components/dm-custom-accent-modal/new-custom-accent-modal.jsx';
import SavedAccentTemplate, {CUSTOM_ACCENTS_KEY} from '../components/dm-custom-accent-modal/saved-accent-template.js';
import { persistAccentCustom, persistAccent } from '../lib/themes/accentPersistance.js';
import { Theme } from '../lib/themes/index.js';
import downloadBlob from '../lib/download-blob.js';
import {getShowOpenFilePicker} from '../lib/tw-file-system-access';

class CustomAccentModal extends React.Component {
    constructor (props) {
        super(props);
        bindAll(this, [
            'activateAccent',
            'deactivateAccent',
            'handleExportAccents',
            'handleImportAccents'
        ]);
        this.props = props;
        this.CUSTOM_ACCENTS_KEY = CUSTOM_ACCENTS_KEY;

        if (
            localStorage.getItem(this.CUSTOM_ACCENTS_KEY) === null ||
            localStorage.getItem(this.CUSTOM_ACCENTS_KEY) === "undefined"
        ) localStorage.setItem(this.CUSTOM_ACCENTS_KEY, JSON.stringify([]));

        const ShowOpenFilePicker = getShowOpenFilePicker();
    }

    activateAccent (accentData) {
        console.log(accentData)
        persistAccentCustom({
            primaryColor: accentData.primaryColor,
            primaryColorDark: accentData.primaryColorDark
        })
    }
    deactivateAccent () {
        this.props.onChangeTheme(this.props.theme.set(localStorage.getItem("tw:accent")))
    }
    handleExportAccents() {
        let savedAccents = localStorage.getItem(this.CUSTOM_ACCENTS_KEY)
        let accents = JSON.parse(savedAccents) == 1 ? [] : JSON.parse(savedAccents)
        let blob = new Blob([JSON.stringify(accents)])
        downloadBlob('custom-accents.json', blob)
    }
    async handleImportAccents(reloadComponents) {
        async function readFile(file) {
            return await file.text();
        }

        let result;

        const pickerOpts = {
            types: [
                {
                    description: "JSON",
                    accept: {
                        "json/*": [".json"],
                    },
                },
            ],
            excludeAcceptAllOption: true,
            multiple: false,
        };

        async function getFile() {
            const [fileHandle] = await ShowOpenFilePicker(pickerOpts);
            return await fileHandle.getFile();
        }
        
        getFile()
            .then(readFile)
            .then((e) => {
                const parsedResult = JSON.parse(e) == 1 ? [] : JSON.parse(e)
                localStorage.setItem(this.CUSTOM_ACCENTS_KEY, JSON.stringify(parsedResult))
                reloadComponents(parsedResult)
            })
            .catch((e) => {
                console.error(e)
            });
    }
    render () {
        const {
            /* eslint-disable no-unused-vars */
            onClose,
            /* eslint-enable no-unused-vars */
            ...props
        } = this.props;
        return (
            <CustomAccentModalComponent
                onClose={this.props.onClose}
                onActivated={this.activateAccent}
                onDeactivated={this.deactivateAccent}
                onExportAccents={this.handleExportAccents}
                onImportAccents={this.handleImportAccents}
                {...props}
            />
        );
    }
}

CustomAccentModal.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
    onChangeTheme: PropTypes.func,
    theme: PropTypes.instanceOf(Theme)
};

const mapStateToProps = state => ({
    theme: state.scratchGui.accent.accent
})

const mapDispatchToProps = dispatch => ({
    onChangeTheme: theme => {
        dispatch(setAccent(theme));
        //dispatch(closeSettingsMenu());
        persistAccent(theme);
    },
    onClose: () => dispatch(closeCustomAccentModal())
});

export default injectIntl(connect(
    mapStateToProps,
    mapDispatchToProps
)(CustomAccentModal));