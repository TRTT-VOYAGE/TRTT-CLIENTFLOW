window.CLIENTFLOW_NAV = [
  {id:"overview",label:"Command overview",icon:"⌂",type:"link"},
  {id:"workspace",label:"Workspaces",icon:"◈",type:"group",children:[
    {id:"crm",label:"ClientFlow CRM",hint:"Customers & relationships"},
    {id:"erp",label:"Enterprise ERP",hint:"Operations & resources"},
    {id:"invoice",label:"Smart Invoice",hint:"Billing & payments"}
  ]},
  {id:"operations",label:"Operations",icon:"▦",type:"group",children:[
    {id:"tasks",label:"Tasks & approvals"},
    {id:"calendar",label:"Calendar"},
    {id:"team",label:"Team workspace"}
  ]},
  {id:"insights",label:"Intelligence",icon:"⌁",type:"group",children:[
    {id:"reports",label:"Reports & analytics"},
    {id:"insights",label:"Business insights"}
  ]},
  {id:"settings",label:"Settings",icon:"⚙",type:"link"}
];
window.CLIENTFLOW_ROUTES = Object.fromEntries(window.CLIENTFLOW_NAV.flatMap(item=>item.type==="group"?item.children.map(child=>[child.id,{label:child.label,parent:item.label}]):[[item.id,{label:item.label,parent:"Command"}]]));
