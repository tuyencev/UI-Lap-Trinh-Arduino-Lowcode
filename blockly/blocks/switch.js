Blockly.Blocks['switch_case_variable'] = {
  init: function() {
    this.appendDummyInput()
        .appendField("switch")
        .appendField(new Blockly.FieldVariable("switchVar"), "SWITCH_VAR");

    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setMutator(new Blockly.Mutator(['case_item_mut', 'default_item_mut']));
    this.caseCount_ = 0;
    this.defaultCount_ = 0;
    this.setColour(210);
    this.updateShape_();
  },

  mutationToDom: function() {
    const container = document.createElement('mutation');
    container.setAttribute('cases', this.caseCount_);
    container.setAttribute('default', this.defaultCount_);
    return container;
  },

  domToMutation: function(xml) {
    this.caseCount_ = parseInt(xml.getAttribute('cases'), 10);
    this.defaultCount_ = parseInt(xml.getAttribute('default'), 10);
    this.updateShape_();
  },

  decompose: function(workspace) {
    const containerBlock = workspace.newBlock('switch_case_mutator_container');
    containerBlock.initSvg();

    let connection = containerBlock.getInput('STACK').connection;
    for (let i = 0; i < this.caseCount_; i++) {
      const caseBlock = workspace.newBlock('case_item_mut');
      caseBlock.initSvg();
      connection.connect(caseBlock.previousConnection);
      connection = caseBlock.nextConnection;
    }

    if (this.defaultCount_) {
      const defaultBlock = workspace.newBlock('default_item_mut');
      defaultBlock.initSvg();
      connection.connect(defaultBlock.previousConnection);
    }

    return containerBlock;
  },

  compose: function(containerBlock) {
    let clauseBlock = containerBlock.getInputTargetBlock('STACK');
    this.caseCount_ = 0;
    this.defaultCount_ = 0;
    const statementConnections = [];
    let defaultConnection = null;

    while (clauseBlock) {
      if (clauseBlock.type === 'case_item_mut') {
        this.caseCount_++;
        statementConnections.push(clauseBlock.statementConnection_);
      } else if (clauseBlock.type === 'default_item_mut') {
        this.defaultCount_++;
        defaultConnection = clauseBlock.statementConnection_;
      }
      clauseBlock = clauseBlock.nextConnection && clauseBlock.nextConnection.targetBlock();
    }

    this.updateShape_();

    for (let i = 0; i < this.caseCount_; i++) {
      Blockly.Mutator.reconnect(statementConnections[i], this, 'CASE' + i);
    }

    Blockly.Mutator.reconnect(defaultConnection, this, 'DEFAULT');
  },

  updateShape_: function() {
    // Remove all dynamic inputs
    for (let i = 0; i < 10; i++) {
      if (this.getInput('CASE' + i)) this.removeInput('CASE' + i);
    }
    if (this.getInput('DEFAULT')) this.removeInput('DEFAULT');

    // Rebuild case inputs
    for (let i = 0; i < this.caseCount_; i++) {
      this.appendStatementInput('CASE' + i)
          .appendField("case")
          .appendField(new Blockly.FieldNumber(i + 1, 0), "CASEVAL" + i)
          .appendField("do");
    }

    if (this.defaultCount_) {
      this.appendStatementInput('DEFAULT').appendField("default");
    }
  }
};
Blockly.Blocks['switch_case_mutator_container'] = {
  init: function() {
    this.appendDummyInput().appendField("switch-case");
    this.appendStatementInput("STACK");
    this.setColour(210);
    this.contextMenu = false;
  }
};

Blockly.Blocks['case_item_mut'] = {
  init: function() {
    this.appendDummyInput().appendField("case");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(230);
    this.contextMenu = false;
  }
};

Blockly.Blocks['default_item_mut'] = {
  init: function() {
    this.appendDummyInput().appendField("default");
    this.setPreviousStatement(true);
    this.setColour(230);
    this.contextMenu = false;
  }
};
