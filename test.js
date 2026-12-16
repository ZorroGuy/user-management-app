void automation.Update_addresses_edit(Int appid,String app_state)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Update_addresses_edit");
dmp.put("Name","Update_addresses_edit");
try 
{
	res = Map();
	res = zoho.crm.getRecordById("Contacts",appid);
	//app_state = "In-Progress";
	// Kyc_address_changed = false;
	// ca_address_changed = false;
	// pa_address_changed = false;
	// ba_address_changed = false;
	// registered_office_address_changed = false;
	// factory_address_changed = false;
	// godown_address_changed = false;
	// branch_office_address_changed = false;
	//info res;
	//kyc
	is_fi_retrigger_kyc_needed = true;
	is_pd_retrigger_kyc_needed = true;
	//comm
	is_fi_retrigger_comm_needed = true;
	is_pd_retrigger_comm_needed = true;
	//perm
	is_fi_retrigger_perm_needed = true;
	is_pd_retrigger_perm_needed = true;
	//office
	is_fi_retrigger_office_needed = true;
	is_pd_retrigger_office_needed = true;
	//professional
	is_fi_retrigger_professional_needed = true;
	is_pd_retrigger_professional_needed = true;
	//business
	is_fi_retrigger_business_needed = true;
	is_pd_retrigger_business_needed = true;
	//registered office
	is_fi_retrigger_registered_needed = true;
	is_pd_retrigger_registered_needed = true;
	//branch office
	is_fi_retrigger_branch_needed = true;
	is_pd_retrigger_branch_needed = true;
	//godown
	is_fi_retrigger_godown_needed = true;
	is_pd_retrigger_godown_needed = true;
	//factory
	is_fi_retrigger_factory_needed = true;
	is_pd_retrigger_factory_needed = true;
	//
	updaterec = Map();
	//Kyc Address
	if(res.get("House_Flat_Shop_Unit_No1") != null)
	{
		kyc_add = res.get("House_Flat_Shop_Unit_No1") + ', ' + res.get("Address_Line_1") + ', ' + res.get("Address_Line_2") + ', ' + res.get("Landmark") + ', ' + res.get("Area_or_Locality") + ", " + res.get("City2") + ", " + res.get("Kyc_State") + " - " + ifnull(ifnull(res.getJSON("Pincode"),Map()).getJSON("name"),"");
		kyc_pincode = ifnull(ifnull(res.getJSON("Pincode"),Map()).getJSON("name"),"");
		updaterec.put("Kyc_Address",kyc_add);
		updaterec.put("Kyc_Pincode",kyc_pincode);
		if(app_state == "Send Back")
		{
			if(kyc_add != res.get("Kyc_Address"))
			{
				Kyc_address_changed = true;
			}
		}
	}
	else
	{
		updaterec.put("Kyc_Address",null);
		updaterec.put("Kyc_Pincode",null);
	}
	//communication address
	if(res.get("Communication_House_Flat_Shop_Unit_No") != null)
	{
		com_add = res.get("Communication_House_Flat_Shop_Unit_No") + ', ' + res.get("Communication_Address_Line1") + ', ' + res.get("Communication_Address_Line2") + ', ' + res.get("Communication_Landmark") + ', ' + res.get("Communication_Area_of_Locality") + ", " + res.get("Communication_District") + ", " + res.get("Communication_City") + ", " + res.get("Communication_State_UT") + " - " + res.get("CA_Pincode").get("name");
		com_pincode = res.get("CA_Pincode").get("name");
		updaterec.put("Communication_Address",com_add);
		updaterec.put("Communication_Pincode1",com_pincode);
		if(app_state == "Send Back")
		{
			if(com_add != res.get("Communication_Address"))
			{
				ca_address_changed = true;
			}
		}
	}
	else
	{
		updaterec.put("Communication_Address",null);
		updaterec.put("Communication_Pincode1",null);
	}
	//Permanent Address
	info res.get("House_Flat_Shop_Unit_No");
	if(res.get("House_Flat_Shop_Unit_No") != null)
	{
		perm_add = res.get("House_Flat_Shop_Unit_No") + ', ' + res.get("Address_1") + ', ' + res.get("Address_2") + ', ' + res.get("Landmark1") + ', ' + res.get("Area_or_Locality1") + ", " + res.get("PA_District1") + ", " + res.get("PA_City1") + ", " + res.get("PA_State1") + " - " + res.get("PA_Pincode").get("name");
		perm_pincode = res.get("PA_Pincode").get("name");
		updaterec.put("Permanent_Address",perm_add);
		updaterec.put("Permanent_Pincode",perm_pincode);
		if(app_state == "Send Back")
		{
			if(perm_add != res.get("Permanent_Address"))
			{
				pa_address_changed = true;
			}
		}
	}
	else
	{
		updaterec.put("Permanent_Address",null);
		updaterec.put("Permanent_Pincode",null);
	}
	//Business address
	if(res.get("Address") != null)
	{
		bus_add = res.get("Address") + ' - ' + ifnull(ifnull(res.getJSON("BA_Pincode"),Map()).getJSON("name"),"");
		bus_pincode = ifnull(ifnull(res.getJSON("BA_Pincode"),Map()).getJSON("name"),"");
		updaterec.put("Primary_Business_Address",bus_add);
		updaterec.put("Business_Pincode",bus_pincode);
		if(app_state == "Send Back")
		{
			if(bus_add != res.get("Primary_Business_Address"))
			{
				ba_address_changed = true;
			}
		}
	}
	else
	{
		updaterec.put("Primary_Business_Address",null);
		updaterec.put("Business_Pincode",null);
	}
	//add business address
	registered_add = false;
	branch_add = false;
	factory_add = false;
	godown_add = false;
	for each  rec in res.get("Add_Business_Address")
	{
		info rec + "row";
		//Registered office address
		if(rec.get("Business_Address_Type") == "Registered Office Address")
		{
			regi_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			regi_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Registered_Office_Address",regi_off_add);
			updaterec.put("Registered_Office_Pincode",regi_off_pincode);
			registered_add = true;
			if(app_state == "Send Back")
			{
				if(regi_off_add != res.get("Registered_Office_Address"))
				{
					registered_office_address_changed = true;
				}
			}
		}
		//Branch office
		if(rec.get("Business_Address_Type") == "Branch Office Address")
		{
			branch_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			branch_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Branch_Office_Address",branch_off_add);
			updaterec.put("Branch_Office_Pincode",branch_off_pincode);
			branch_add = true;
			if(app_state == "Send Back")
			{
				if(branch_off_add != res.get("Branch_Office_Address"))
				{
					branch_office_address_changed = true;
				}
			}
		}
		//Factory address
		if(rec.get("Business_Address_Type") == "Factory Address")
		{
			factory_off_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			factory_off_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Factory_Address",factory_off_add);
			updaterec.put("Factory_Address_Pincode",factory_off_pincode);
			factory_add = true;
			if(app_state == "Send Back")
			{
				if(factory_off_add != res.get("Factory_Address"))
				{
					factory_address_changed = true;
				}
			}
		}
		//Godown address
		if(rec.get("Business_Address_Type") == "Godown Address")
		{
			godown_add = rec.get("AddressLine_1") + ', ' + rec.get("AddressLine_2") + ', ' + rec.get("LandMark") + ', ' + rec.get("City") + ', ' + rec.get("State") + " - " + ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			godown_add_pincode = ifnull(ifnull(rec.getJSON("Pincode"),Map()).getJSON("name"),"");
			updaterec.put("Godown_Address",godown_add);
			updaterec.put("Godown_Address_Pincode",godown_add_pincode);
			godown_add = true;
			if(app_state == "Send Back")
			{
				if(godown_add != res.get("Godown_Address"))
				{
					godown_address_changed = true;
				}
			}
		}
	}
	if(!godown_add)
	{
		updaterec.put("Godown_Address",null);
		updaterec.put("Godown_Address_Pincode",null);
	}
	if(!factory_add)
	{
		updaterec.put("Factory_Address",null);
		updaterec.put("Factory_Address_Pincode",null);
	}
	if(!branch_add)
	{
		updaterec.put("Branch_Office_Address",branch_off_add);
		updaterec.put("Branch_Office_Pincode",branch_off_pincode);
	}
	if(!registered_add)
	{
		updaterec.put("Registered_Office_Address",null);
		updaterec.put("Registered_Office_Pincode",null);
	}
	info "kyc address >>" + kyc_add + " " + kyc_pincode;
	info "comm address >>" + com_add + " " + com_pincode;
	info "perm address >>" + perm_add + " " + perm_pincode;
	info "bus add address >>" + bus_add + " " + bus_pincode;
	info "regi_off_add address >>" + regi_off_add + " " + regi_off_pincode;
	info "branch_off_add address >>" + branch_off_add + " " + branch_off_pincode;
	info "factory_off_add address >>" + factory_off_add + " " + factory_off_pincode;
	info "godown_add address >>" + godown_add + " " + godown_add_pincode;
	// updaterec.put("Communication_Address_Changed",ca_address_changed);
	// updaterec.put("Business_Address_Changed",ba_address_changed);
	// updaterec.put("Registered_Office_Address_Changed",registered_office_address_changed);
	// updaterec.put("Branch_Office_Address_Changed",branch_office_address_changed);
	// updaterec.put("Factory_Address_Changed",factory_address_changed);
	// updaterec.put("Godown_Address_Changed",godown_address_changed);
	// updaterec.put("Kyc_Address",kycadd);
	// updaterec.put("Communication_Address",comadd);
	// updaterec.put("Permanent_Address",peradd);
	//
	//Update address in Applicants 
	try 
	{
		// info applicant_id;
		app_rec = res;
		updated_subform = app_rec.get("Addresses_Tracker");
		info app_rec.getJSON("Application_Stage");
		if(app_rec.getJSON("Application_Stage") == "DDE" || app_rec.getJSON("Application_Stage") == "Credit Journey" || ifnull(app_rec.getJSON("Application_Stage"),"").equalsIgnoreCase("In Principle Sanction") || app_rec.getJSON("id") == 419602000080658429)
		{
			// check to update addresses when not assigned
			query = "select id,Applicant,Initiated_By,Business_Address,Communication_Address,Pincode,Kyc_Address,Permanent_Address,Employment_Address,Address_Type from Field_Investigation where (((Lead_ID=" + res.getJSON("LAN_NO") + ") and (Case_Status='Not assigned')) and Applicant.id=" + appid + ")";
			queryMap = Map();
			queryMap.put("select_query",query);
			info query;
			resp = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/coql"
				type :POST
				parameters:queryMap.toString()
				connection:"zohocrmall"
			];
			info "RESP" + resp;
			try 
			{
				query = "select id,Applicant,Address_for_PD,Address_Type from PD where ((Name=" + res.getJSON("LAN_NO") + ") and (PD_Status='Not assigned' and Applicant.id=" + appid + "))";
				queryMap = Map();
				queryMap.put("select_query",query);
				info query;
				resp_pd = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info "resp_pd " + resp_pd;
				if(resp_pd != "")
				{
					for each  pd_rec in resp_pd.getJSON("data")
					{
						if(pd_rec.getJSON("Address_Type") == "Office Address")
						{
							if(app_rec.getJSON("Office_Address_Pincode") == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",app_rec.getJSON("Office_Address"));
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Office Address")
										{
											address.put("Address",app_rec.getJSON("Office_Address"));
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + app_rec.getJSON("Office_Address_Pincode") + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",app_rec.getJSON("Office_Address"));
									create_pd_record.put("Pincode",app_rec.getJSON("Office_Address_Pincode"));
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Office Address")
											{
												address.put("Address",app_rec.getJSON("Office_Address"));
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_office_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Professional Address")
						{
							if(app_rec.getJSON("Professional_Address_Pincode") == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",app_rec.getJSON("Professional_Address"));
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Professional Address")
										{
											address.put("Address",app_rec.getJSON("Professional_Address"));
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + app_rec.getJSON("Professional_Address_Pincode") + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",app_rec.getJSON("Professional_Address"));
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Professional Address")
											{
												address.put("Address",app_rec.getJSON("Professional_Address"));
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_professional_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Business Address")
						{
							if(bus_pincode == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",bus_add);
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Business Address")
										{
											address.put("Address",bus_add);
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + bus_pincode + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",bus_add);
									create_pd_record.put("Pincode",bus_pincode);
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Business Address")
											{
												address.put("Address",bus_add);
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_business_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Branch Office Address")
						{
							if(branch_off_pincode == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",branch_off_add);
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Branch Office Address")
										{
											address.put("Address",branch_off_add);
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + branch_off_pincode + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",branch_off_add);
									create_pd_record.put("Pincode",branch_off_pincode);
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Branch Office Address")
											{
												address.put("Address",branch_off_add);
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_branch_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Registered Office Address")
						{
							if(regi_off_pincode == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",regi_off_add);
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Registered Office Address")
										{
											address.put("Address",regi_off_add);
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + regi_off_pincode + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",regi_off_add);
									create_pd_record.put("Pincode",regi_off_pincode);
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Registered Office Address")
											{
												address.put("Address",regi_off_add);
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_registered_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Factory Address")
						{
							if(factory_off_pincode == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",factory_off_add);
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Factory Address")
										{
											address.put("Address",factory_off_add);
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + factory_off_pincode + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",factory_off_add);
									create_pd_record.put("Pincode",factory_off_pincode);
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Factory Address")
											{
												address.put("Address",factory_off_add);
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_factory_needed = false;
						}
						if(pd_rec.getJSON("Address_Type") == "Godown Address")
						{
							if(godown_add_pincode == pd_rec.getJSON("Pincode"))
							{
								create_pd_record = Map();
								create_pd_record.put("Address_for_PD",godown_add);
								try 
								{
									pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
									addresses_subform = list();
									for each  address in pd_record_data.getJSON("Address_Details1")
									{
										if(address.getJSON("Address_Type") == "Godown Address")
										{
											address.put("Address",godown_add);
											addresses_subform.add(address);
										}
										else
										{
											addresses_subform.add({"id":address.getJSON("id")});
										}
									}
									create_pd_record.put("Address_Details1",addresses_subform);
									info "addresses_subform " + addresses_subform;
								}
								catch (e)
								{
									info "error in " + e;
									emp = Map();
									emp.put("details",dmp);
									emp.put("error_message",e.toString());
									emp.put("action_performed",">Record updating.");
									info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							else
							{
								response = zoho.crm.searchRecords("PD_Vendor_Master","Pincode:equals:" + godown_add_pincode + "");
								info "Vendor Record" + response;
								create_pd_record = Map();
								if(response.size() > 0)
								{
									user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
									info "HRMIS Record" + user;
									create_pd_record.put("Address_for_PD",godown_add);
									create_pd_record.put("Pincode",godown_add_pincode);
									try 
									{
										pd_record_data = zoho.crm.getRecordById("PD",pd_rec.getJSON("id"));
										addresses_subform = list();
										for each  address in pd_record_data.getJSON("Address_Details1")
										{
											if(address.getJSON("Address_Type") == "Godown Address")
											{
												address.put("Address",godown_add);
												addresses_subform.add(address);
											}
											else
											{
												addresses_subform.add({"id":address.getJSON("id")});
											}
										}
										create_pd_record.put("Address_Details1",addresses_subform);
										info "addresses_subform " + addresses_subform;
									}
									catch (e)
									{
										info "error in " + e;
										emp = Map();
										emp.put("details",dmp);
										emp.put("error_message",e.toString());
										emp.put("action_performed",">Record updating.");
										info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
									}
									if(user != null)
									{
										create_pd_record.put("Agency_Name",user.get(0).get("Name"));
										create_pd_record.put("Owner",user.get(0).get("User_ID"));
									}
								}
								else
								{
									create_pd_record.put("Owner",564272000000285001);
								}
								info zoho.crm.updateRecord("PD",pd_rec.getJSON("id"),create_pd_record);
							}
							is_pd_retrigger_godown_needed = false;
						}
					}
				}
			}
			catch (e)
			{
				info e;
				emp = Map();
				emp.put("details",dmp);
				emp.put("error_message",e.toString());
				emp.put("action_performed",">Record updating.");
				info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
			}
			if(resp != "")
			{
				/*
			info "kyc address >>" + kyc_add + " " + kyc_pincode;
			info "comm address >>" + com_add + " " + com_pincode;
			info "perm address >>" + perm_add + " " + perm_pincode;
			info "bus add address >>" + bus_add + " " + bus_pincode;
			info "regi_off_add address >>" + regi_off_add + " " + regi_off_pincode;
			info "branch_off_add address >>" + branch_off_add + " " + branch_off_pincode;
			info "factory_off_add address >>" + factory_off_add + " " + factory_off_pincode;
			info "godown_add address >>" + godown_add + " " + godown_add_pincode;
			*/
				for each  fi_rec in resp.getJSON("data")
				{
					if(fi_rec.get("Address_Type") == "KYC Address")
					{
						if(kyc_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Kyc_Address",kyc_add);
							create_fi_record.put("Address",kyc_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + kyc_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Kyc_Address",kyc_add);
								create_fi_record.put("Address",kyc_add);
								create_fi_record.put("Pincode",kyc_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_kyc_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Communication Address")
					{
						if(com_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Communication_Address",com_add);
							create_fi_record.put("Address",com_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + com_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Communication_Address",com_add);
								create_fi_record.put("Address",com_add);
								create_fi_record.put("Pincode",com_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_comm_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Permanent Address")
					{
						if(perm_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Permanent_Address",perm_add);
							create_fi_record.put("Address",perm_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + perm_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Permanent_Address",perm_add);
								create_fi_record.put("Address",perm_add);
								create_fi_record.put("Pincode",perm_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_perm_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Business Address")
					{
						if(bus_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Business_Address",bus_add);
							create_fi_record.put("Address",bus_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + bus_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Business_Address",bus_add);
								create_fi_record.put("Address",bus_add);
								create_fi_record.put("Pincode",bus_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_business_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Registered Office Address")
					{
						// regi_off_add + " " + regi_off_pincode;
						if(regi_off_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Business_Address",regi_off_add);
							create_fi_record.put("Address",regi_off_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + regi_off_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Business_Address",regi_off_add);
								create_fi_record.put("Address",regi_off_add);
								create_fi_record.put("Pincode",regi_off_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_registered_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Branch Office Address")
					{
						//branch_off_add + " " + branch_off_pincode;
						if(branch_off_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Business_Address",branch_off_add);
							create_fi_record.put("Address",branch_off_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + branch_off_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Business_Address",branch_off_add);
								create_fi_record.put("Address",branch_off_add);
								create_fi_record.put("Pincode",branch_off_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_branch_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Factory Address")
					{
						//factory_off_add + " " + factory_off_pincode;
						if(factory_off_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Business_Address",factory_off_add);
							create_fi_record.put("Address",factory_off_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + factory_off_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Business_Address",factory_off_add);
								create_fi_record.put("Address",factory_off_add);
								create_fi_record.put("Pincode",factory_off_pincode);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_factory_needed = false;
					}
					else if(fi_rec.get("Address_Type") == "Godown Address")
					{
						// godown_add + " " + godown_add_pincode;
						if(godown_add_pincode == fi_rec.getJSON("Pincode"))
						{
							create_fi_record = Map();
							create_fi_record.put("Business_Address",godown_add);
							create_fi_record.put("Address",godown_add);
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						else
						{
							response = zoho.crm.searchRecords("FI_Vendor_Master","Pincode:equals:" + godown_add_pincode + "");
							info "Vendor Record" + response;
							create_fi_record = Map();
							if(response.size() > 0)
							{
								user = zoho.crm.searchRecords("HRMIS","Email:equals:" + response.get(0).get("Email") + "");
								info "HRMIS Record" + user;
								create_fi_record.put("Business_Address",godown_add);
								create_fi_record.put("Pincode",godown_add_pincode);
								create_fi_record.put("Address",godown_add);
								if(user != null)
								{
									create_fi_record.put("FI_Agency_Email",user.get(0).get("Email"));
									create_fi_record.put("FI_Conducted_By","External");
									create_fi_record.put("FI_Agency_Manager_Name",response.get(0).get("Manager_Name"));
									create_fi_record.put("FI_Agency_Name",user.get(0).get("Name"));
									create_fi_record.put("Owner",user.get(0).get("User_ID"));
									create_fi_record.put("FI_Manager",user.get(0).get("User_ID"));
								}
							}
							else
							{
								create_fi_record.put("Owner",564272000000285001);
							}
							info zoho.crm.updateRecord("Field_Investigation",fi_rec.getJSON("id"),create_fi_record);
						}
						is_fi_retrigger_godown_needed = false;
					}
				}
			}
			try 
			{
				//get related PD records
				pd_related_records = zoho.crm.getRelatedRecords("PD","Accounts",app_rec.getJSON("Account_Name").getJSON("id"));
				// 			 info pd_related_records;
				for each  pd_record in pd_related_records
				{
					if(pd_record.getJSON("Applicant").getJSON("id") == appid)
					{
						info "if";
						//Business Address
						if(pd_record.getJSON("Address_Type").equalsIgnoreCase("Business Address") && !pd_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info "PDs";
							info pd_record.getJSON("Address_for_PD") + " - " + bus_add;
							if(pd_record.getJSON("Address_for_PD") == bus_add)
							{
								info "PDs1";
								is_pd_retrigger_business_needed = false;
							}
						}
						//Registered Office Address
						if(pd_record.getJSON("Address_Type").equalsIgnoreCase("Registered Office Address") && !pd_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info pd_record.getJSON("Address_for_PD") + " - " + regi_off_add;
							if(pd_record.getJSON("Address_for_PD") == regi_off_add)
							{
								is_pd_retrigger_registered_needed = false;
							}
						}
						//Branch Office Address
						if(pd_record.getJSON("Address_Type").equalsIgnoreCase("Branch Office Address") && !pd_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info pd_record.getJSON("Address_for_PD") + " - " + branch_off_add;
							if(pd_record.getJSON("Address_for_PD") == branch_off_add)
							{
								is_pd_retrigger_branch_needed = false;
							}
						}
						//Factory Address
						if(pd_record.getJSON("Address_Type").equalsIgnoreCase("Factory Address") && !pd_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info pd_record.getJSON("Address_for_PD") + " - " + factory_off_add;
							if(pd_record.getJSON("Address_for_PD") == factory_off_add)
							{
								is_pd_retrigger_factory_needed = false;
							}
						}
						//Godown Address
						if(pd_record.getJSON("Address_Type").equalsIgnoreCase("Godown Address") && !pd_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info pd_record.getJSON("Address_for_PD") + " - " + godown_add;
							if(pd_record.getJSON("Address_for_PD") == godown_add)
							{
								is_pd_retrigger_godown_needed = false;
							}
						}
					}
				}
				//get related FI records
				fi_related_records = zoho.crm.getRelatedRecords("FI","Accounts",app_rec.getJSON("Account_Name").getJSON("id"));
				// 			 info fi_related_records;
				for each  fi_record in fi_related_records
				{
					if(fi_record.getJSON("Applicant").getJSON("id") == appid)
					{
						//KYC Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("KYC Address") && !fi_record.getJSON("Case_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Kyc_Address") + " - " + kyc_add;
							if(fi_record.getJSON("Kyc_Address") == kyc_add)
							{
								is_fi_retrigger_kyc_needed = false;
							}
						}
						//Communication Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Communication Address") && !fi_record.getJSON("Case_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Communication_Address") + " - " + com_add;
							if(fi_record.getJSON("Communication_Address") == com_add)
							{
								is_fi_retrigger_comm_needed = false;
							}
						}
						//permanent Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Permanent Address") && !fi_record.getJSON("Case_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Permanent_Address") + " - " + perm_add;
							if(fi_record.getJSON("Permanent_Address") == perm_add)
							{
								is_fi_retrigger_perm_needed = false;
							}
						}
						//Business Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Business Address") && !fi_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Business_Address") + " - " + bus_add;
							if(fi_record.getJSON("Business_Address") == bus_add)
							{
								is_fi_retrigger_business_needed = false;
							}
						}
						//Registered Office Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Registered Office Address") && !fi_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Business_Address") + " - " + regi_off_add;
							if(fi_record.getJSON("Business_Address") == regi_off_add)
							{
								is_fi_retrigger_registered_needed = false;
							}
						}
						//Branch Office Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Branch Office Address") && !fi_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Business_Address") + " - " + branch_off_add;
							if(fi_record.getJSON("Business_Address") == branch_off_add)
							{
								is_fi_retrigger_branch_needed = false;
							}
						}
						//Factory Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Factory Address") && !fi_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Business_Address") + " - " + factory_off_add;
							if(fi_record.getJSON("Business_Address") == factory_off_add)
							{
								is_fi_retrigger_factory_needed = false;
							}
						}
						//Godown Address
						if(fi_record.getJSON("Address_Type").equalsIgnoreCase("Godown Address") && !fi_record.getJSON("PD_Status").equalsIgnoreCase("Cancelled"))
						{
							info fi_record.getJSON("Business_Address") + " - " + godown_add;
							if(fi_record.getJSON("Business_Address") == godown_add)
							{
								is_fi_retrigger_godown_needed = false;
							}
						}
					}
				}
			}
			catch (e)
			{
				info "error occured here" + e;
				emp = Map();
				emp.put("details",dmp);
				emp.put("error_message",e.toString());
				emp.put("action_performed",">Record updating.");
				info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
			}
			info "is_pd_retrigger_business_needed" + is_pd_retrigger_business_needed;
			info "is_pd_retrigger_registered_needed" + is_pd_retrigger_registered_needed;
			info "is_pd_retrigger_branch_needed" + is_pd_retrigger_branch_needed;
			info "is_pd_retrigger_factory_needed" + is_pd_retrigger_factory_needed;
			info "is_pd_retrigger_godown_needed" + is_pd_retrigger_godown_needed;
			//
			info "is_fi_retrigger_kyc_needed " + is_fi_retrigger_kyc_needed;
			info "is_fi_retrigger_comm_needed " + is_fi_retrigger_comm_needed;
			info "is_fi_retrigger_perm_needed " + is_fi_retrigger_perm_needed;
			info "is_fi_retrigger_business_needed " + is_fi_retrigger_business_needed;
			info "is_fi_retrigger_registered_needed " + is_fi_retrigger_registered_needed;
			info "is_fi_retrigger_branch_needed " + is_fi_retrigger_branch_needed;
			info "is_fi_retrigger_factory_needed " + is_fi_retrigger_factory_needed;
			info "is_fi_retrigger_godown_needed " + is_fi_retrigger_godown_needed;
			//
			for each  rec in updated_subform
			{
				if(rec.get("Address_Type") == "KYC Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",kyc_add);
					}
					else if(!kyc_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_kyc_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
					}
				}
				if(rec.get("Address_Type") == "Communication Address")
				{
					info "Comm add" + com_add;
					info "rec.get(Address)" + rec.get("Address");
					if(rec.get("Address") == null)
					{
						rec.put("Address",com_add);
					}
					else if(!com_add.equalsIgnoreCase(rec.get("Address")))
					{
						info "Not same" + com_add.equalsIgnoreCase(rec.get("Address"));
						if(is_fi_retrigger_comm_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						//rec.put("PD_Retrigger",true);
					}
				}
				if(rec.get("Address_Type") == "Permanent Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",perm_add);
					}
					else if(!perm_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_comm_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						//rec.put("PD_Retrigger",true);
					}
				}
				// 			if(rec.get("Address_Type") == "Office Address")
				// 			{
				// 				if(rec.get("Address").isNull())
				// 				{
				// 					rec.put("Address",app_rec.get("Office_Address"));
				// 				}
				// 				else if(app_rec.get("Office_Address") != rec.get("Address"))
				// 				{
				// 					rec.put("Changed",true);
				// 				}
				// 			}
				// 			if(rec.get("Address_Type") == "Professional Address")
				// 			{
				// 				if(rec.get("Address").isNull())
				// 				{
				// 					rec.put("Address",app_rec.get("Professional_Address"));
				// 				}
				// 				else if(app_rec.get("Professional_Address") != rec.get("Address"))
				// 				{
				// 					rec.put("Changed",true);
				// 				}
				// 			}
				if(rec.get("Address_Type") == "Business Address")
				{
					info "Business address";
					info bus_add;
					info rec.get("Address");
					if(rec.get("Address") == null)
					{
						rec.put("Address",bus_add);
					}
					else if(!bus_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_business_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						if(is_pd_retrigger_business_needed)
						{
							info "PD_Retrigger>>bus";
							rec.put("PD_Retrigger",true);
						}
						else
						{
							info "PD_Retrigger>>False";
							rec.put("PD_Retrigger",false);
						}
					}
				}
				if(rec.get("Address_Type") == "Registered Office Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",regi_off_add);
					}
					else if(!regi_off_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_registered_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						if(is_pd_retrigger_registered_needed)
						{
							rec.put("PD_Retrigger",true);
						}
						else
						{
							info "PD_Retrigger>>False";
							rec.put("PD_Retrigger",false);
						}
					}
				}
				if(rec.get("Address_Type") == "Branch Office Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",branch_off_add);
					}
					else if(!branch_off_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_branch_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						if(is_pd_retrigger_branch_needed)
						{
							rec.put("PD_Retrigger",true);
						}
						else
						{
							info "PD_Retrigger>>False";
							rec.put("PD_Retrigger",false);
						}
					}
				}
				if(rec.get("Address_Type") == "Factory Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",factory_off_add);
					}
					else if(!factory_off_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_factory_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						if(is_pd_retrigger_factory_needed)
						{
							rec.put("PD_Retrigger",true);
						}
						else
						{
							info "PD_Retrigger>>False";
							rec.put("PD_Retrigger",false);
						}
					}
				}
				if(rec.get("Address_Type") == "Godown Address")
				{
					if(rec.get("Address") == null)
					{
						rec.put("Address",godown_add);
					}
					else if(!godown_add.equalsIgnoreCase(rec.get("Address")))
					{
						if(is_fi_retrigger_godown_needed)
						{
							rec.put("Changed",true);
						}
						else
						{
							rec.put("Changed",false);
						}
						if(is_pd_retrigger_godown_needed)
						{
							rec.put("PD_Retrigger",true);
						}
						else
						{
							info "PD_Retrigger>>False";
							rec.put("PD_Retrigger",false);
						}
					}
				}
			}
		}
		info "UPDATED SUBFORM>> " + updated_subform;
		updaterec.put("Addresses_Tracker",updated_subform);
		//info zoho.crm.updateRecord("Contacts",res.getJSON("id"),{"Addresses_Tracker":updated_subform});
		//add code to trigger FI / PD if address changed
	}
	catch (e)
	{
		info e;
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed",">Record updating.");
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	if(res.get("Applicants_Type") == "Applicant" && res.get("Constitution_Type") == "Sole Proprietor")
	{
		updaterec.put("Primary_Applicant_Email",res.get("Personal_Email_ID1"));
		updaterec.put("Personal_Email_ID",res.get("Personal_Email_ID1"));
		updaterec.put("Key_Person_Email_ID",res.get("Personal_Email_ID1"));
	}
	update = zoho.crm.updateRecord("Contacts",appid,updaterec);
	info update + "here";
	try 
	{
		info "Entity_Industry_Type==" + res.get("Entity_Industry_Type");
		if(res.get("Entity_Industry_Type") != null)
		{
			// 		industry = zoho.crm.searchRecords("Industry_Master","(Name:equals:" + res.get("Entity_Industry_Type") + ")");
			industry = zoho.crm.getRecordById("Industry_Master",res.get("Entity_Industry_Type").get("id"));
			info industry;
			// 		if(industry.size() > 0)
			// 		{
			updaterec.put("Amber_industry",industry.get("Amber"));
			// 			updaterec.put("Industry_Margin",industry.get("Margin"));
			updaterec.put("Negative_Industry",industry.get("Negative_Industries"));
			// 		}
		}
		info updaterec;
		update = zoho.crm.updateRecord("Contacts",appid,updaterec);
		info update;
	}
	catch (e)
	{
		info "error";
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed",">Record updating.");
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed",">Overall catch.");
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
}
