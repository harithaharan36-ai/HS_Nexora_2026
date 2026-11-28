import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createBlankOrder } from '../shared/order-state.js';
import { orderCompletion, normalizedOrder, orderSchema } from '../shared/order-validation.js';
import { validOrder } from './order-fixture.js';
const blank = () => createBlankOrder(randomUUID());
test('fresh order contains no customer preferences and starts at exactly 0/7', () => {
  const order = blank(), state = orderCompletion(order);
  assert.equal(state.completed, 0); assert.equal(state.progress, 0); assert.equal(state.canSubmit, false);
  assert.ok(Object.values(state.sections).every(v => v === false));
  for (const [key, value] of Object.entries(order)) {
    if (key === 'client_request_id') continue;
    if (typeof value === 'string') assert.equal(value, '', key);
  }
  assert.deepEqual(Object.values(order.selected_palette), ['', '', '', '', '', '']);
  assert.deepEqual(order.colour_preferences, {mode:'',heading:'',button:'',notes:'',likes:[]});
  assert.deepEqual(order.design_style, []); assert.equal(order.confirmation, false);
});
test('progress runs from zero through seven using actual validated sections', () => {
  const order = blank(), values = validOrder();
  const groups = [
    ['customer_name','email','whatsapp_number'], ['service_type'],
    ['project_name','project_purpose','project_description','website_type'],
    ['selected_palette','colour_preferences'], ['font_count','heading_font','body_font'],
    ['design_style','background_style','layout_style','animation_preference','theme'], ['budget'],
  ];
  for (const [index, fields] of groups.entries()) {
    for (const field of fields) order[field] = values[field];
    assert.equal(orderCompletion(order).completed, index + 1);
  }
  assert.equal(orderCompletion(order).canSubmit, false, 'Confirmation is not a phantom eighth section');
  order.confirmation = true; assert.equal(orderCompletion(order).canSubmit, true);
});
test('invalid email and partial required choices do not complete a section', () => {
  const order = {...blank(), customer_name:'Customer', email:'invalid', whatsapp_number:'+91 9876543210'};
  assert.equal(orderCompletion(order).sections.customer, false);
  order.email='customer@example.com'; assert.equal(orderCompletion(order).sections.customer, true);
  order.design_style=['Luxury']; assert.equal(orderCompletion(order).sections.design, false);
  order.selected_palette = {...validOrder().selected_palette, accent:''};
  order.colour_preferences.mode='Ready-made palette'; assert.equal(orderCompletion(order).sections.colours, false);
});
test('clearing any required choice immediately decreases progress', () => {
  for (const [section, name, empty] of [['customer','email',''],['service','service_type',''],['project','project_purpose',''],['colours','selected_palette',{...validOrder().selected_palette,primary:''}],['typography','body_font',''],['design','theme',''],['additional','budget','']]) {
    const order = {...validOrder(), [name]:empty};
    const state = orderCompletion(order); assert.equal(state.sections[section], false); assert.equal(state.completed, 6); assert.equal(state.canSubmit, false);
  }
});
test('conditional fields remain required even with unrelated blank enums', () => {
  const order = {...blank(),service_type:'Surprise Website',project_name:'Project',project_purpose:'Testing required occasion',project_description:'This description is long enough to validate.'};
  assert.equal(orderCompletion(order).sections.project, false);
  order.special_occasion='Birthday'; assert.equal(orderCompletion(order).sections.project, true);
  order.service_type='Website Development'; assert.equal(orderCompletion(order).sections.project, false);
  order.website_type='Portfolio'; assert.equal(orderCompletion(order).sections.project, true);
});
test('one/two/three-font combinations require exactly the chosen font roles', () => {
  const order = {...validOrder(),font_count:'1',heading_font:'Poppins',body_font:'',highlight_font:''};
  assert.equal(orderCompletion(order).sections.typography, true);
  assert.equal(normalizedOrder(order).body_font, 'Poppins', 'One font throughout explicitly reuses the chosen font');
  order.font_count='2'; assert.equal(orderCompletion(order).sections.typography, false);
  order.body_font='Inter'; assert.equal(orderCompletion(order).sections.typography, true);
  order.font_count='3'; assert.equal(orderCompletion(order).sections.typography, false);
  order.highlight_font='Caveat'; assert.equal(orderCompletion(order).sections.typography, true);
});
test('optional fields may remain empty and are not replaced by sample preferences', () => {
  const order = {...validOrder(),country:'',target_audience:'',service_extras:{},number_of_pages:'',design_references:'',additional_requirements:'',delivery_date:'',reference_urls:[]};
  order.colour_preferences={mode:'Ready-made palette',heading:'',button:'',notes:'',likes:[]};
  assert.equal(orderCompletion(order).completed, 7); assert.equal(orderCompletion(order).canSubmit, true);
  const parsed=orderSchema.parse(normalizedOrder(order));
  assert.equal(parsed.colour_preferences.heading, ''); assert.equal(parsed.colour_preferences.button, '');
  assert.equal(parsed.country, ''); assert.equal(parsed.delivery_date, ''); assert.deepEqual(parsed.reference_urls, []);
  order.colour_preferences.heading='#12';assert.equal(orderCompletion(order).canSubmit,false,'An optional field must be valid if supplied');
});
test('fresh state factories do not share mutable palette or option values', () => {
  const first=blank(), second=blank();first.design_style.push('Luxury');first.selected_palette.primary='#123ABC';
  assert.deepEqual(second.design_style, []); assert.equal(second.selected_palette.primary, '');
});
