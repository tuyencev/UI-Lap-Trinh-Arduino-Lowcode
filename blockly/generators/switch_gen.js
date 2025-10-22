Blockly.Arduino['switch_case_variable'] = function(block) {
  let rawName = block.getFieldValue('SWITCH_VAR') || 'switchVar';

  if (['void', 'int', 'char', 'if', 'else', 'float', 'setup', 'loop'].includes(rawName)) {
    rawName = 'switchVar';
  }

  const variable = Blockly.Arduino.variableDB_.getName(
    rawName, Blockly.Variables.NAME_TYPE);

 
  if (!Blockly.Arduino.definitions_['var_' + variable]) {
    Blockly.Arduino.definitions_['var_' + variable] = 'int ' + variable + ' = 0;';
  }


  let code = 'switch (' + variable + ') {\n';

  for (let i = 0; i < block.caseCount_; i++) {
    const val = block.getFieldValue('CASEVAL' + i);
    const stmt = Blockly.Arduino.statementToCode(block, 'CASE' + i);
    code += '  case ' + val + ':\n' + stmt + '    break;\n';
  }

  if (block.defaultCount_) {
    const defaultStmt = Blockly.Arduino.statementToCode(block, 'DEFAULT');
    code += '  default:\n' + defaultStmt;
  }

  code += '}\n';
  return code;
};
