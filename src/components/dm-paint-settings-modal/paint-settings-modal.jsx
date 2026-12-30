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

const Header = props => (
    <div className={styles.header}>
        {props.children}
        <div className={styles.divider} />
    </div>
);
Header.propTypes = {
    children: PropTypes.node
};

const PaintSettingsModalComponent = props => (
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
                This is currently unfinished and being worked on.
            </Header>
        </Box>
    </Modal>
)

PaintSettingsModalComponent.propTypes = {
    intl: intlShape,
    onClose: PropTypes.func,
};

export default injectIntl(PaintSettingsModalComponent)